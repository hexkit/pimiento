# Design

## Context

Auth owns users and publishes `auth.users.created` to the `users.created` fanout exchange (`publish-users-created`). Nothing consumes it yet, and auth cannot delete users. The store application owns stores, in its own database, and is driven by the store gRPC service. Applications never share a database or call each other in process: a service may call another service's gRPC API through an output port of the application it drives.

Store managers pair a store with a user. The pairing needs a foreign key on the user side so a deleted user cannot keep managing stores, and the store database has no user table to point at.

### What the AMQP transport offers a consumer

From `@inversifyjs/framework-cqrs-amqp@0.4.0`:

- A connection with `listenersEnabled: true` opens one receiver per address declared by an AMQP `@EventHandler`, and dispatches each message to every handler declared on that address, in declaration order. Routing is by address only.
- `deserialize(message)` may return `undefined` to decline. A message is accepted once every handler on the address handled or declined it and at least one handled it. A message every handler declines is rejected with `amqp:not-found`.
- A handler that throws settles the message by `handlerErrorOutcome`: `reject` (default), `release`, or `modified`.
- Delivery is at least once. Messages of one address are handled concurrently up to `creditWindow` (default 100). Order holds only with one consumer, a credit window of 1, and no redelivery.
- The JSON serializer sets no `subject`. A connection may set a serializer per address.

### What RabbitMQ does

RabbitMQ 4 accepts AMQP 1.0 sends to `/exchanges/<exchange>/<routing key>` and receives from `/queues/<queue>`. A topic exchange delivers a message to every queue bound with a matching key. A quorum queue dead-letters rejected messages to its dead-letter target.

## Goals / Non-Goals

**Goals:**

- Admins add, remove, and list store managers.
- A user deleted in auth stops managing every store, without the store application knowing what a user is.
- The pattern is generic: the next application that points at users, or at any entity owned elsewhere, repeats it.

**Non-Goals:**

- Enriching manager lists with emails. A caller that needs them calls auth's `Search` by identifiers.
- What a store manager may do. Authorization by store comes later, and always asks auth for the live user first.
- Deleting several users at once over HTTP. The gRPC `DeleteMany` takes up to 50, and the HTTP operation sends one.
- Reconciling references with auth. See risks.
- Changing how auth publishes: still at most once, with the retries of `publish-users-created`.

## Decisions

### Store user references, not users

The store database gets `UserEntityRef`, the identifier auth assigned and when the store recorded it, and nothing else. Copying emails or roles would create a second source of truth. [Entity references](../../../docs/architecture/backend/entity-references.md) describes the pattern, and this change is its first use.

```prisma
model UserEntityRef {
  id             String         @id @db.Uuid
  created_at     DateTime       @default(now())
  store_managers StoreManager[]
}

model UserEntityRefTombstone {
  id         String   @id @db.Uuid
  deleted_at DateTime @default(now())
}

model StoreManager {
  store_id   String        @db.Uuid
  user_id    String        @db.Uuid
  created_at DateTime      @default(now())
  store      Store         @relation(fields: [store_id], references: [id], onDelete: Cascade)
  user       UserEntityRef @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@id([store_id, user_id])
  @@index([user_id])
}
```

`Store` gains `managers StoreManager[]`. The index on `user_id` makes the cascade from a user cheap.

### Tombstones and a lock per user, because one queue does not give order

The proposal put both events on one queue so a deletion could not overtake its creation. One queue is the right topology, but it does not give order:

- Every service runs several instances, and they compete on the queue. Instance 1 can still be applying `created` when instance 2 applies `deleted`.
- One instance handles up to 100 messages of a queue at once.
- A message released after a database failure, or redelivered after a lost connection, comes back after later ones.
- The resolve flow races the listener: it can learn from auth that a user exists, then the listener applies the deletion, then the resolve records the reference. No queue is involved.

In every case a reference to a deleted user would come back and stay forever. So the store application records each applied deletion in `UserEntityRefTombstone` and never adds a reference for a tombstoned identifier. `add` and `remove` each run in one transaction that first takes `pg_advisory_xact_lock(hashtextextended('user-entity-ref:' || id, 0))` for each lowercase identifier, in sorted order to avoid deadlocks, so a check and the write that follows it never interleave with the other operation for the same user:

- `remove(ids)`: insert the tombstones with `ON CONFLICT DO NOTHING`, then delete the references. The cascade deletes the managers.
- `add(ids)`: insert a reference for each identifier without a tombstone with `ON CONFLICT DO NOTHING`, then return the identifiers that have a reference.

Auth generates UUIDs and never reuses one, so a tombstone never blocks a new user. A tombstone is a UUID and a time, kept forever. The lock lives in PostgreSQL, as the many-instances rule requires. Single active consumer or a credit window of 1 would not cover redeliveries or the resolve race, and would remove the listener's parallelism.

With order no longer mattering, one queue still keeps the topology small: one queue, one dead-letter queue, one receiver.

### Resolve against the table, then against auth

The add-manager handler resolves the user through two output ports:

1. `UserEntityRefPersistenceOutputPort.find([userId])`. Found: step 4.
2. `UserDirectoryOutputPort.findExisting([userId])`, implemented by `UserDirectoryGrpcAdapter` with `UserServiceClient.Search({ ids, pageSize })`, called with `callGrpcUnary` and a 5-second deadline. Not returned: `UserNotFoundError`. Any gRPC failure: `UserDirectoryUnavailableError`.
3. `UserEntityRefPersistenceOutputPort.add([userId])`. Not returned, because a tombstone appeared since step 2: `UserNotFoundError`.
4. `StoreManagerPersistenceOutputPort.add(storeId, userId)` with `ON CONFLICT DO NOTHING`. A foreign key violation on `user_id` (the user was deleted after step 1 or 3) is `UserNotFoundError`. One on `store_id` is `StoreNotFoundError`.

The handler checks the store first, so a missing store never costs an auth call. Step 4 runs in its own transaction: it needs no lock, because the foreign key refuses a reference deleted meanwhile. Steps 3 and 4 are deliberately not one transaction. A reference left by a failed step 4 is the row the listener records for `auth.users.created`: auth just confirmed the user, and the tombstone and lock rules still keep it from outliving a deletion. Rolling it back could remove a reference another resolve or the listener relies on. Before step 1 the handler checks that the identifier is a UUID and lowercases it: a malformed identifier is `UserNotFoundError`, as malformed store identifiers already are, and every step uses the lowercase value.

Step 2 asks auth through the internal gRPC service, as [applications, libraries, and services](../../../docs/architecture/backend/index.md#applications-libraries-and-services) allows. The store application depends on `@pimiento/backend-auth-user-grpc` for the client and the reason enum, never on the auth application. `buildStoreGrpcContainer` reads `PIMIENTO_STORE_AUTH_GRPC_ADDRESS`. Only the store gRPC service binds the directory adapter. The listener never resolves.

`Search` gains `repeated string ids = 4` instead of a new RPC, as the request asked: the store application asks with one identifier today, and a reconciliation job would ask with 50. Auth's `UserFindQuery` gains `ids`. A non-UUID identifier is dropped before the query, matching the store's handling of malformed identifiers. More than 50 is `INVALID_USER_QUERY`, the page size limit.

### One topic exchange, a routing key, and a subject

`users.events` replaces `users.created`. It is a topic exchange rather than a fanout, so each consumer queue binds only the events it handles. When auth later publishes, say, `auth.users.email-verified`, the store queue does not receive it and does not dead-letter it. Every consumer still gets its own copy, so it is still a fan-out across queues.

Each `@Event` declares its own address, the exchange plus its routing key:

```ts
@Event({
  identifier: USERS_DELETED_SUBJECT, // 'auth.users.deleted'
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: USERS_DELETED_ADDRESS, // '/exchanges/users.events/auth.users.deleted'
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
export class UsersDeletedEvent { ... }
```

Both events arrive on one queue, so the listener needs a tag. The routing key does not reach a consumer reliably, so each message sets `subject` to its identifier. The framework's JSON serializer sets no subject, and a connection can set a serializer per address, so `@pimiento/backend-amqp` gains `buildSubjectJsonSerializer(subject)` (the JSON serializer's output plus `properties.subject`) and `AmqpContainerModule` takes a map of serializers by address. The auth gRPC service passes `usersEventsSerializers` from the events contract package. If the framework later tags messages with their identifier by default, the map goes away and nothing else changes.

### An events contract package

`@pimiento/backend-auth-user-events` at `packages/backend/apps/auth/user-events` is to the events what `@pimiento/backend-auth-user-grpc` is to the RPCs. It exports:

- `USERS_EVENTS_EXCHANGE` (`users.events`), the two subjects, and the two exchange addresses.
- `UsersEventBody` (`{ ids: string[] }`) and `parseUsersEventBody(message)`, a zod parse of the JSON data body that returns `undefined` when the body is not exactly `ids`, an array of strings.
- `usersEventsSerializers`, the serializer map for the publisher.

The auth application uses the addresses and subjects. The store listener uses the subjects and the parser. Neither imports the other's application. The package depends on `@pimiento/backend-amqp` for the serializer builder and on `@inversifyjs/framework-cqrs-amqp` for the message type, not on any application.

### A listener service per consuming application

`@pimiento/backend-store-amqp` at `packages/backend/services/store-amqp` is a driving service, like the gRPC service beside it. It loads the store application's container modules, `@pimiento/backend-amqp` with listeners enabled, and `@pimiento/backend-metrics`, and builds a `CqrsProvider` with the AMQP transport. It does not open a gRPC port.

Its adapter layer has two handlers on `/queues/store.users.events`:

```ts
@EventHandler({
  event: UsersDeletedMessage,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: STORE_USERS_EVENTS_QUEUE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class UsersDeletedAmqpHandler
  implements Amqp1Dot0MessageHandler<UsersDeletedMessage>
{
  public deserialize(message: Amqp1Dot0Message): UsersDeletedMessage | undefined {
    if (message.properties?.subject !== USERS_DELETED_SUBJECT) {
      return undefined;
    }
    const body: UsersEventBody | undefined = parseUsersEventBody(message);
    return body === undefined ? undefined : new UsersDeletedMessage(body.ids);
  }

  public async handle(message: UsersDeletedMessage): Promise<void> {
    await this.#userEntityRefInputPort.removeMany(message.ids);
  }
}
```

`UsersCreatedMessage` and `UsersDeletedMessage` are the listener's own `@Event` classes, with no transport of their own. They are not auth's classes, which declare publish addresses. `UserEntityRefInputPort` sends `AddUserEntityRefsCommand` or `RemoveUserEntityRefsCommand`, whose handlers call `UserEntityRefPersistenceOutputPort`. Both drop identifiers that are not UUIDs and lowercase the rest, so the listener and the resolve flow lock and write the same value for one user.

The store gRPC service keeps serving requests while the listener is down, and the listener scales with event volume, not with request volume. That is why the listener is its own process rather than a receiver inside the store gRPC service.

Settlement:

- `handlerErrorOutcome: 'release'`. A handler fails only when the database fails. Releasing keeps the message until the database returns, and the Prisma connection timeout paces the redeliveries. `reject` would dead-letter every event during a short outage.
- A message no handler reads is rejected by the transport with `amqp:not-found`, whatever the outcome option, and the quorum queue dead-letters it to `store.users.events.dead`.
- `creditWindow` stays 100. Order does not matter.

On `SIGTERM` or `SIGINT` the listener calls `close({ drainTimeout: 10000 })` and then unbinds the container, with `process.on` listeners sharing one stop promise, as the auth gRPC service does. Messages not settled by then are redelivered by the broker.

### Auth deletes users

```proto
rpc DeleteMany(DeleteManyUsersRequest) returns (DeleteManyUsersResponse);

message DeleteManyUsersRequest {
  // 1 to 50 identifiers. Unknown and malformed ones change nothing.
  repeated string ids = 1;
}

message DeleteManyUsersResponse {}
```

`UserManagementInputPort.deleteMany(ids)` sends `DeleteManyUsersCommand`. Its handler refuses an empty list or more than 50 entries with `InvalidUserIdsError` (`INVALID_ARGUMENT`, `INVALID_USER_IDS`), drops malformed identifiers, lowercases the rest, and calls `UserPersistenceOutputPort.deleteMany(ids)`. The Prisma adapter runs `DELETE FROM "User" WHERE id = ANY($1) RETURNING id` and returns the removed identifiers to the handler, exactly what this call removed: two concurrent deletes of one user never both announce it. When that list is not empty, the handler calls `UserEventOutputPort.publishDeleted(removedIds)`, one message per call.

`DeleteMany` answers an empty response: whether a call removed anything tells the caller nothing it can act on. A delete is not a failure when nothing matched. A caller that needs to know whether a user existed searches first, as the HTTP operation does.

The Prisma relations of `PasswordCredential`, `OAuthIdentity`, `EmailVerificationToken`, and `PasswordResetToken` gain `onDelete: Cascade` in one migration. Access tokens in Redis need no change: `authenticate` reads the user again and fails when it is gone, and the token expires on its own.

### Admins delete a user over HTTP

`DELETE /v1/users/{userId}` in `UserHttpController` declares `@UseGuard(AdminUserGuard)` and reads the caller with `@BearerToken()` through `Authenticate`, so it can compare identifiers. The guard runs first: a member gets 403 even when naming themselves. Then:

1. The path identifier, lowercased, equals the caller's: 409 `cannot-delete-current-user`, with no delete. This keeps an admin from locking themselves out, and the last admin from removing the only admin.
2. `UserServiceClient.search({ ids: [userId], pageSize: 1 })` through `callGrpcUnary` with the auth deadline. No user, including for a malformed identifier, is 404 `user-not-found`, with no delete.
3. Otherwise `UserServiceClient.deleteMany({ ids: [userId] })` the same way, then 204. Two admins deleting one user at once both get 204, and auth announces the deletion once.

The events go out from the auth gRPC service, as for any delete: the HTTP service publishes nothing. `AGENTS.md` and the HTTP lint forbid `createWithPassword` and `createWithOAuthIdentity` on `UserServiceClient`. `deleteMany` is allowed, as `search` already is, because neither grants a role. The `user-http-api` operations requirement also lists `GET /v1/users`, which shipped in an earlier change without a spec update.

### Broker topology

`definitions.json` replaces `users.created` and `dev.users.created` with:

| Kind | Name | Settings |
| --- | --- | --- |
| exchange | `users.events` | topic, durable |
| queue | `dev.users.events` | classic, `x-max-length` 1000, drop-head, bound with `#` |
| queue | `store.users.events` | quorum, `x-dead-letter-exchange` `""`, `x-dead-letter-routing-key` `store.users.events.dead`, bound with `auth.users.created` and `auth.users.deleted` |
| queue | `store.users.events.dead` | quorum |

The `pimiento` user keeps its permissions on the vhost. Production brokers get the same queues from their own definitions.

### Docs

- New `docs/architecture/backend/entity-references.md`: the generic pattern.
- `cqrs.md`, events across processes: consumers, the topic exchange, subjects, the listener service.
- `index.md`: the listener service as a driving service, and a link to entity references.
- `instances.md`: the per-identifier advisory lock, and competing listener instances.
- `setup.md`: the new queues, the listener service, and the auth address variable.
- `AGENTS.md`: the pattern, the events contract package, and the listener service.

## Risks / Trade-offs

- [Lost deletions] Auth publishes at most once, so a deletion it gives up on leaves the reference and the user's manager rows. → A deleted user cannot authenticate, so stale rows grant nothing. Store authorization later must always ask auth for the live user. A reconciliation job, `Search` by identifiers in batches of 50 and `remove` what auth does not return, closes the gap when needed.
- [Tombstones grow] One row per deleted user, forever. → A UUID and a timestamp per deletion, and deletions are rare.
- [Auth on the write path] Adding a manager whose created event has not arrived needs auth. → Fails closed with 503, and only until the listener catches up. Reads never call auth.
- [Hot redelivery during a database outage] `release` redelivers at once. → Each attempt waits for the Prisma connection timeout, and the store gRPC service is failing at the same time anyway. Revisit with a delayed retry if logs get noisy.
- [Breaking exchange rename] `users.created` disappears. → Nothing consumes it. Both exchanges live only in definitions, and the dev broker starts empty.
- [Serializer map drift] An event whose address is missing from `usersEventsSerializers` is published without a subject, and the store listener dead-letters it. → The contract package builds the map from the same constants as the addresses, and a spec checks that every address has a serializer.

## Migration Plan

1. Archive `publish-users-created` (after its task 7.3), so this change's `user-events` deltas apply to the main spec.
2. Deploy auth with `users.events` after the broker definitions hold it. Messages auth publishes before the store queue exists are dropped by the exchange, and the resolve flow covers them.
3. Deploy the store migration and gRPC service, then the listener.

Rollback: stop the listener. The store gRPC service keeps working through the resolve flow, and references stay valid.

## Open Questions

- Should the framework tag messages with their identifier as `subject` by default? It would remove the serializer map. Worth an upstream request.
