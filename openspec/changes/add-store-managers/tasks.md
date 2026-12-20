# Tasks

## 0. Prerequisite

- [ ] 0.1 Archive `publish-users-created` once its task 7.3 is done, so the `user-events` deltas of this change apply to `openspec/specs/user-events/spec.md`. Verify with `pnpm exec openspec validate add-store-managers --strict`.

## 1. Broker

- [x] 1.1 In `packages/backend/tools/docker/rabbitmq/definitions.json`, replace `users.created` and `dev.users.created` with the `users.events` topic exchange, `dev.users.events` bound with `#`, the quorum queue `store.users.events` bound with `auth.users.created` and `auth.users.deleted` and dead-lettered to `store.users.events.dead`, and the quorum queue `store.users.events.dead`, as `design.md` describes. Verify from the repository root with `docker compose -f packages/backend/tools/docker/compose.yaml up --wait dev-broker` reporting healthy, then the management UI.

## 2. AMQP library

- [x] 2.1 Add `buildSubjectJsonSerializer(subject)` to `@pimiento/backend-amqp`: the framework JSON serializer's message plus `properties.subject`. Colocate a spec covering the body bytes, `contentType`, `durable`, a generated `messageId`, and the subject.
- [x] 2.2 Let `AmqpContainerModule` take options: a serializer map by address for the publishing connection, and `listenersEnabled`, `handlerErrorOutcome`, and `receiverOptions` for a consuming one. Keep today's behavior when they are omitted. Extend its spec for each option.

## 3. Auth events contract

- [x] 3.1 Add `packages/backend/apps/auth/user-events` as `@pimiento/backend-auth-user-events`, copying the package files of `@pimiento/backend-auth-user-grpc` without the protobuf generation. Export `USERS_EVENTS_EXCHANGE`, `USERS_CREATED_SUBJECT`, `USERS_DELETED_SUBJECT`, `USERS_CREATED_ADDRESS`, `USERS_DELETED_ADDRESS`, `UsersEventBody`, `parseUsersEventBody`, and `usersEventsSerializers`. Colocate specs: the parser accepts `{"ids":[...]}` and returns `undefined` for a missing `ids`, an extra property, a non-string entry, a non-JSON body, and a non-data body; every address has a serializer with its subject.

## 4. Auth

- [x] 4.1 Add `repeated string ids = 4` to `SearchUsersRequest`, `DeleteMany(DeleteManyUsersRequest) returns (DeleteManyUsersResponse)`, with an empty response, to `UserService`, and `INVALID_USER_IDS` to `UserErrorReason` in `user.proto`, with comments for the limits. Regenerate with `pnpm run build`.
- [x] 4.2 Add `ids` to `UserFindQuery` and the search path: drop non-UUID entries, lowercase the rest, refuse more than 50 with `UserFindQueryInvalidError`, and filter with `id in` combined with the other criteria. Cover each `user` spec scenario of "Search users by identifiers" in the handler, validator, and Prisma adapter specs.
- [x] 4.3 Add a Prisma migration with `onDelete: Cascade` on `PasswordCredential`, `OAuthIdentity`, `EmailVerificationToken`, and `PasswordResetToken`.
- [x] 4.4 Add `DeleteManyUsersCommand`, `DeleteManyUsersCommandHandler`, `InvalidUserIdsError`, `UserPersistenceOutputPort.deleteMany` and its Prisma implementation with `DELETE ... RETURNING id`, `UserManagementInputPort.deleteMany`, `UsersDeletedEvent`, and `UserEventOutputPort.publishDeleted`. The handler publishes one message with the removed identifiers only after the delete resolves, and nothing when none were removed. The command and `deleteMany` return nothing. Colocate specs for every path: empty list, 51 entries, malformed and unknown identifiers dropped, uppercase input, no publish on a failure or when nothing was removed.
- [x] 4.5 Move `UsersCreatedEvent` and `UsersDeletedEvent` to the addresses of the contract package. Update the specs that assert `/exchanges/users.created`.
- [x] 4.6 In `@pimiento/backend-auth-grcp`, serve `DeleteMany` with `INVALID_USER_IDS` in the error filter, map `ids` on `Search`, and pass `usersEventsSerializers` to `AmqpContainerModule`. Extend the service and container specs.

## 5. Store application

- [x] 5.1 Add `UserEntityRef`, `UserEntityRefTombstone`, and `StoreManager` to the store Prisma schema with a migration, as `design.md` describes.
- [x] 5.2 Add the user entity reference feature: `UserEntityRefPersistenceOutputPort` (`find`, `add`, `remove`), `UserEntityRefPersistencePrismaAdapter` with the advisory lock and tombstone rules, `AddUserEntityRefsCommand`, `RemoveUserEntityRefsCommand`, their handlers, `UserEntityRefInputPort`, and `UserEntityRefContainerModule`. The adapter spec covers the lock call, sorted identifiers, a tombstoned add, a repeated add, a repeated remove, and the cascade. Add an integration spec with two concurrent transactions showing that a resolve racing a remove leaves no reference.
- [x] 5.3 Add `UserDirectoryOutputPort` (`findExisting(ids)`) and `UserDirectoryGrpcAdapter` with `UserServiceClient.Search`, `callGrpcUnary`, and a 5-second deadline. Map every failure to `UserDirectoryUnavailableError`. Add `@pimiento/backend-auth-user-grpc` and the `PIMIENTO_STORE_AUTH_GRPC_ADDRESS` environment variable to the store application's env feature, bound only by the directory module.
- [x] 5.4 Add the store manager feature: `StoreManager` models, `AddStoreManagerCommand`, `RemoveStoreManagerCommand`, `StoreManagerListQuery`, their handlers with the resolve flow in `design.md`, `StoreManagerPersistenceOutputPort` and its Prisma adapter (foreign key violations mapped by column), `UserNotFoundError`, `UserDirectoryUnavailableError`, `StoreManagerManagementInputPort`, and `StoreManagerContainerModule`. Colocate specs covering every `store-manager` scenario that the application decides.
- [x] 5.5 Export the new commands, queries, models, errors, and container modules from `index.ts`.

## 6. Store gRPC

- [x] 6.1 Add `store_manager.proto` with `StoreManagerService` (`Add`, `Remove`, `List`) to `@pimiento/backend-store-store-grpc`, add `USER_NOT_FOUND` and `USER_DIRECTORY_UNAVAILABLE` to `StoreErrorReason`, and export the client.
- [x] 6.2 Serve `StoreManagerService` in `@pimiento/backend-store-grcp` with an error filter for the new reasons. Load the directory and store manager modules, read `PIMIENTO_STORE_AUTH_GRPC_ADDRESS`, and add it to `.env.example` and both Turbo environment lists.

## 7. Store listener service

- [x] 7.1 Add `packages/backend/services/store-amqp` as `@pimiento/backend-store-amqp`, scaffolded from `@pimiento/backend-store-grcp` without gRPC. It validates `PIMIENTO_AMQP_URL`, `PIMIENTO_STORE_DATABASE_URL`, and its metrics address, loads the store application, `@pimiento/backend-amqp` with listeners enabled and `handlerErrorOutcome: 'release'`, and `@pimiento/backend-metrics`, and builds a `CqrsProvider` with the AMQP transport.
- [x] 7.2 Add `UsersCreatedMessage`, `UsersDeletedMessage`, `UsersCreatedAmqpHandler`, and `UsersDeletedAmqpHandler` on `/queues/store.users.events`, as `design.md` describes. Specs: each handler declines the other subject, an unknown subject, and a malformed body, and calls the input port with the identifiers.
- [x] 7.3 Add the graceful stop: `process.on` for `SIGINT` and `SIGTERM` sharing one stop promise, `close({ drainTimeout: 10000 })`, then `unbindAllAsync`.
- [x] 7.4 Add `start` and `start:dev` scripts, `.env.example`, Turbo environment lists, and the root dev scripts that start every service.

## 8. HTTP

- [x] 8.1 Add the three manager operations to the `@pimiento/backend-http` OpenAPI document under the `stores` tag, with `user-not-found` as a problem code.
- [x] 8.2 Add the controller with `AdminUserGuard`, calls through `StoreManagerServiceClient` with `callGrpcUnary` and a deadline, and the reason table for `STORE_NOT_FOUND`, `USER_NOT_FOUND`, `USER_DIRECTORY_UNAVAILABLE`, and `STORE_DATABASE_UNAVAILABLE`. Cover every `store-http-api` scenario in specs.

- [x] 8.3 Add `DELETE /v1/users/{userId}` to the OpenAPI document and `UserHttpController` with `AdminUserGuard`, the self-deletion check, a `search` by the identifier that answers 404 when it finds no user, `deleteMany` through `callGrpcUnary`, and the problem codes `user-not-found` and `cannot-delete-current-user`. Add `INVALID_USER_IDS` to the auth reason table. Keep the lint rule against user creation and add a spec that `deleteMany` is allowed. Cover every `user-http-api` scenario of this change in specs.

## 9. Docs

- [x] 9.1 Update `docs/architecture/backend/cqrs.md`, `index.md`, `docs/architecture/instances.md`, `docs/setup.md`, and `AGENTS.md` as `design.md` lists, so they match the implementation.

## 10. Checks

- [x] 10.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [ ] 10.2 Add e2e cases for the manager operations: add, list, remove, unknown user, member refused, and a user deleted with `DELETE /v1/users/{userId}` disappearing from the list once the listener applies the event. Add e2e cases for the user deletion: 204 then 404, member refused, self-deletion refused, and the deleted user's token refused. Run `pnpm test:e2e` with `pnpm start:dev`.
- [ ] 10.3 Manual check with the dev broker: stop the listener, sign up, add the user as a manager (resolve through auth), start the listener, and confirm one reference. Delete the user with `DELETE /v1/users/{userId}`, confirm `dev.users.events` holds one `auth.users.deleted` message, confirm the manager disappears, publish an `auth.users.created` for that identifier from the management UI, and confirm no reference comes back. Publish a message with an unknown subject and confirm it lands in `store.users.events.dead`.
- [x] 10.4 Run `pnpm exec openspec validate add-store-managers --strict`. It passes.
