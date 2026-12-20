# Proposal

## Why

Admins need to name the users who manage a store. A store manager pairs a store with a user, but users belong to auth and stores to the store application: the store database cannot point at the auth user table, and the store application cannot load auth. When auth deletes a user, that user must stop managing every store, and the store application must not keep rows for a user that no longer exists.

This change introduces the entity reference pattern for that: the store application keeps a table of user identifiers that auth has announced, its store manager rows point at that table with a cascading foreign key, and a new listener service keeps the table in step with auth's events. [Entity references](../../../docs/architecture/backend/entity-references.md) describes the pattern generically.

## What Changes

- **BREAKING** Auth publishes user events to one durable topic exchange, `users.events`, instead of the `users.created` fanout exchange. Each message's routing key and `subject` are its event identifier: `auth.users.created` or `auth.users.deleted`. The body stays `{"ids":["<id>"]}`. Nothing consumes `users.created` yet.
- Auth deletes users: the internal `UserService` gains `DeleteMany`, which removes 1 to 50 users by identifier, each with its credentials, identities, and pending tokens, returns nothing, and publishes one `auth.users.deleted` message with the identifiers it removed after the delete is committed. Unknown identifiers change nothing. The users' access tokens stop working because authentication reads the user again.
- The HTTP API gains `DELETE /v1/users/{userId}` for admins. It searches auth for the identifier, answers 404 `user-not-found` when no user has it, and otherwise calls `DeleteMany` with that identifier and answers 204. It refuses an admin deleting their own user with 409 `cannot-delete-current-user`.
- The `user-http-api` spec catches up with `GET /v1/users`, which shipped without a spec change.
- Auth's `SearchUsersRequest` gains `repeated string ids`, at most 50, so a caller can ask which of many users exist.
- Add the auth events contract package `@pimiento/backend-auth-user-events`, with the exchange, the addresses, the subjects, and a body parser. Auth publishes with it and consumers read with it.
- The store application gains `UserEntityRef` (a user identifier and when it was recorded), `UserEntityRefTombstone` (the identifiers auth deleted), and `StoreManager` (a store and a user reference, both with a cascading foreign key).
- The store application resolves a user before it makes them a manager: it looks in `UserEntityRef`, and when the user is not there it asks auth's `Search` by identifier and records the reference when auth has the user. A user auth does not have is a user-not-found failure. Auth being unreachable is an unavailable failure.
- Add the store listener service `@pimiento/backend-store-amqp` at `packages/backend/services/store-amqp`. It consumes the queue `store.users.events`, bound to `users.events` with both routing keys, adds a reference for each created user and removes the reference, and with it every store manager row, for each deleted user. Applying events is idempotent and independent of their order.
- The store gRPC contract gains `StoreManagerService` with `Add`, `Remove`, and `List`, and the reasons `USER_NOT_FOUND` and `USER_DIRECTORY_UNAVAILABLE`.
- The HTTP API gains `GET /v1/stores/{storeId}/managers`, `PUT /v1/stores/{storeId}/managers/{userId}`, and `DELETE /v1/stores/{storeId}/managers/{userId}`, for admins only.
- The dev broker definitions replace `users.created` and `dev.users.created` with `users.events`, `dev.users.events`, `store.users.events`, and `store.users.events.dead`.
- Architecture docs: a new [entity references](../../../docs/architecture/backend/entity-references.md) document, and the CQRS, backend index, instances, and setup docs and `AGENTS.md` updated for consumers.

## Capabilities

### New Capabilities

- `user-entity-ref`: The store application's references to auth users: the listener that applies user events, and the resolve flow that falls back to auth.
- `store-manager`: Add, remove, and list the managers of a store through the internal store service.

### Modified Capabilities

- `user-events`: One topic exchange for all user events, routing keys and subjects, and the deleted-user event.
- `user`: Delete many users by identifier, and search users by many identifiers.
- `user-http-api`: Delete a user over HTTP as an admin, and the user operations list including `GET /v1/users`.
- `store-http-api`: The store manager operations.

## Impact

- Depends on `publish-users-created` being archived first: this change modifies requirements that change adds to `user-events`.
- `@pimiento/backend-auth-application`: `UsersDeletedEvent`, `DeleteManyUsersCommand`, `UserEventOutputPort.publishDeleted`, the `InvalidUserIdsError`, the identifier filter on `UserFindQuery`, both events declaring their `users.events` addresses, and a Prisma migration that cascades user deletion to dependent rows.
- `@pimiento/backend-auth-user-grpc`: `DeleteMany`, `DeleteManyUsersRequest`, `DeleteManyUsersResponse`, the `INVALID_USER_IDS` reason, and `SearchUsersRequest.ids`.
- `@pimiento/backend-auth-grcp`: the `DeleteMany` RPC, the identifier filter, and a subject on each published message.
- `@pimiento/backend-amqp`: per-address serializers, so a publisher sets `subject`, and options to run a listener connection.
- New package `@pimiento/backend-auth-user-events` at `packages/backend/apps/auth/user-events`.
- `@pimiento/backend-store-application`: the three tables and their migration, the user entity reference and store manager features, and a gRPC adapter to auth. New dependencies `@pimiento/backend-auth-user-grpc` and `@pimiento/backend-auth-user-events`.
- `@pimiento/backend-store-store-grpc` and `@pimiento/backend-store-grcp`: `StoreManagerService`, and the auth gRPC address in the store service's environment.
- New service `@pimiento/backend-store-amqp`, with its own metrics port, environment, `start` and `start:dev` scripts, and Turbo environment lists.
- `@pimiento/backend-http-service` and `@pimiento/backend-http`: the three manager operations, `DELETE /v1/users/{userId}`, and the problem codes `user-not-found` and `cannot-delete-current-user`. The lint rule that forbids creating users through `UserServiceClient` stays; `deleteMany` is allowed.
- `packages/backend/tools/docker/rabbitmq/definitions.json` and the e2e suite.
