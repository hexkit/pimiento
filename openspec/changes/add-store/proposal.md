# Proposal

## Why

The platform needs stores: named places that products, prices, and fulfillment will later belong to. A store is an identifier and a unique name. Internal callers need to create, find, rename, and delete stores. Signed-in users need to read a store over the public API, and admins need to create and rename them there.

## What Changes

- Add the store application package `@pimiento/backend-store-application` at `packages/backend/apps/store/application`, with store as its first feature.
- A store has an identifier and a name. The database also records when each store was created and last updated, and no result carries those times.
- A name is 1 through 128 characters of well-formed Unicode, with no control characters and no leading or trailing white space, and is stored as submitted. Names are unique, compared exactly: `Acme` and `acme` are two names.
- Identifiers are UUIDs matched in any letter case and returned in lowercase.
- Create one store, find stores by many identifiers, rename one store, and delete one store. Creating or renaming to a name in use fails and changes nothing. Renaming or deleting an identifier that is not stored fails. A search ignores identifiers that cannot exist.
- Add the store gRPC contract `@pimiento/backend-store-store-grpc` at `packages/backend/apps/store/store-grpc`, and the store gRPC service `@pimiento/backend-store-grcp` at `packages/backend/services/store-grcp`. Its `StoreService` exposes `Create`, `Delete`, `Find`, and `Update`, and answers failures with `INVALID_ARGUMENT`, `NOT_FOUND`, `ALREADY_EXISTS`, `UNAVAILABLE`, or `INTERNAL`, never with an internal message. The listen address comes from the environment.
- The HTTP API gains `POST /v1/stores`, `PATCH /v1/stores/{storeId}`, and `GET /v1/stores/{storeId}`. Every store operation needs an access token. Any signed-in user, member or admin, reads a store. Only an admin creates or renames one. The HTTP API does not delete stores.

## Capabilities

### New Capabilities

- `store`: Create a store, find stores by identifier, rename one, and delete one.
- `store-http-api`: Create, rename, and read a store over the public HTTP API, with access token authentication and admin checks.

### Modified Capabilities

- None. The HTTP rules that `add-access-tokens` generalizes (request shape, unknown paths and methods, preflight, bearer authentication, role check) already cover operations outside the user API.

## Impact

- Depends on `add-access-tokens`: bearer authentication, `AccessTokenInputPort.authenticate` and `authenticateAdmin`, the `forbidden` code, and the operation table in the HTTP service.
- New package `@pimiento/backend-store-application`: domain model, commands and queries, handlers, ports, a Prisma adapter, env and Prisma container modules, and a feature container module. Layout follows `@pimiento/backend-price-application`.
- New `Store` table in a new `pimiento_store` database, with its Prisma migration.
- New packages `@pimiento/backend-store-store-grpc` and `@pimiento/backend-store-grcp`, following `@pimiento/backend-price-currency-grpc` and `@pimiento/backend-price-grcp`. The service listens on port 50054 in development.
- `@pimiento/backend-http`: `Store`, `StoreCreation`, and `StoreUpdate` schemas, the `stores` tag, and three problem codes.
- `@pimiento/backend-http-service`: a `stores` feature, the store container modules, and `PIMIENTO_STORE_*` variables.
- `knip.ts`: entries for the two gRPC packages.
