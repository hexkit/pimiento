# Tasks

## 1. Package

- [x] 1.1 Add `packages/backend/apps/store/application` as `@pimiento/backend-store-application`. Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore` from `@pimiento/backend-price-application`. Keep its dependency set and peer dependencies, and point the repository directory at the new path. `.env.example` defines the three `PIMIENTO_STORE_*` variables of `design.md`. `prisma.config.ts` reads `PIMIENTO_STORE_DATABASE_URL`. Add the `Store` model and a migration that creates the table, the primary key, and the unique index on `name`. Leave `src/generated/**` gitignored. Verify with `pnpm install`, `pnpm --filter @pimiento/backend-store-application exec prisma validate`, and `pnpm --filter @pimiento/backend-store-application exec prisma generate`.

## 2. Environment and Prisma client

- [x] 2.1 Add `Environment`, `ProcessEnvironment`, `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, and `EnvContainerModule`, following the price env feature with the `PIMIENTO_STORE_*` names. Colocate specs for the builder and the service with the nested `describe` structure in `docs/testing/unit-testing.md`. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/env`.
- [x] 2.2 Add `StorePrismaContainerModule`, binding the store client under `Symbol.for('store.PrismaClient')` as `design.md` describes, with a spec. Verify with `pnpm --filter @pimiento/backend-store-application run build`.

## 3. Domain

- [x] 3.1 Add the `Store` interface (`id`, `name`) under `src/stores/domain/models`, with no timestamps. Verify with `pnpm --filter @pimiento/backend-store-application run build`.
- [x] 3.2 Add `StoreService` under `src/stores/domain/services` with `isValidName` and `normalizeId` from `design.md`, and no decorators. Colocate `StoreService.spec.ts`. For names, cover `A`, `Acme Outlet North`, `Pimientos Ñandú 東京`, 128 emoji, 128 ASCII letters, and a name with U+FEFF at an edge returning true. Cover `''`, three spaces, ` Acme`, `Acme `, `Acme` followed by U+00A0, `Ac\u0000me`, `Acme\nNorth`, `Acme\uD800`, 129 ASCII letters, and 129 emoji returning false. For ids, cover a lowercase UUID returned as is, an uppercase UUID returned lowercased, and `not-a-uuid`, a UUID without hyphens, and a UUID in braces each returning `undefined`. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/domain/services/StoreService.spec.ts`.

## 4. Application model

- [x] 4.1 Add `CreateStoreCommand` (`store.store.create`), `UpdateStoreCommand` (`store.store.update`), `DeleteStoreCommand` (`store.store.delete`), and `StoreFindQuery` (`store.store.find`), importing `reflect-metadata`. Add `StoreToCreate` and `StoreToUpdate` interfaces, and `StoreInvalidError`, `StoreNotFoundError`, `StoreNameAlreadyUsedError`, and `StorePersistenceUnavailableError` (with `cause`) under `src/stores/application/models`. Verify with `pnpm --filter @pimiento/backend-store-application run build`.
- [x] 4.2 Add `StorePersistenceOutputPort` with `create`, `update`, `delete`, and `findByIds`, plus `storePersistenceOutputPortIdentifier`. Add `UuidV4Generator` with a spec expecting a UUID version 4. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/services/UuidV4Generator.spec.ts`.
- [x] 4.3 Add `StoreFixtures` with `any` and `with...` getters for stores, ids, names, and the values the specs below use, as `docs/testing/fixtures.md` describes. Verify with `pnpm --filter @pimiento/backend-store-application run build`.

## 5. Handlers

- [x] 5.1 Add `CreateStoreCommandHandler`: an invalid name throws `StoreInvalidError` without a port call, a valid one calls `create`, and a port rejection propagates. Colocate a spec for those paths. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/handlers/CreateStoreCommandHandler.spec.ts`.
- [x] 5.2 Add `UpdateStoreCommandHandler`: a malformed id throws `StoreNotFoundError`, and an invalid name throws `StoreInvalidError`, both without a port call. Otherwise it calls `update` with the lowercased id, and a port rejection propagates. Colocate a spec for those paths. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/handlers/UpdateStoreCommandHandler.spec.ts`.
- [x] 5.3 Add `DeleteStoreCommandHandler`: a malformed id throws `StoreNotFoundError` without a port call. Otherwise it calls `delete` with the lowercased id, and a port rejection propagates. Colocate a spec. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/handlers/DeleteStoreCommandHandler.spec.ts`.
- [x] 5.4 Add `StoreFindQueryHandler`: it drops malformed ids, lowercases and removes repeats, returns `[]` without a port call when none are left, and otherwise returns `findByIds`. Colocate a spec for no ids, only malformed ids, a repeated id, an uppercase id, and a mix. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/handlers/StoreFindQueryHandler.spec.ts`.

## 6. Input port

- [x] 6.1 Add `StoreManagementInputPort` with `create`, `update`, `delete`, `findMany`, and `findById`, as `design.md` describes. Colocate a spec with one nested `describe` per method, using `StoreFixtures`. For `create` and `update`, cover the read finding the store and finding none (`StoreNotFoundError`). For `findById`, cover found and not found. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/ports/StoreManagementInputPort.spec.ts`.

## 7. Persistence

- [x] 7.1 Add `StorePersistencePrismaAdapter`, injected with the store client identifier, implementing the table in `design.md`. Rows map to `Store` with no timestamps. `P2002` on create or update maps to `StoreNameAlreadyUsedError`. `P2025` on update or delete maps to `StoreNotFoundError`. `PrismaClientInitializationError` and the connection codes in `design.md` map to `StorePersistenceUnavailableError` on every method. Any other error propagates. Colocate a spec that mocks the client and covers each row of the table and an unmapped error. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/adapter/prisma/adapters/StorePersistencePrismaAdapter.spec.ts`.

## 8. Composition

- [x] 8.1 Add `StoreContainerModule`, which binds the handlers, the input port, and the generator as singletons, and the port identifier to the Prisma adapter. Colocate a spec that resolves each binding as a singleton, plus a path where a sync command bus handles `CreateStoreCommand`. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/adapter/inversify/modules/StoreContainerModule.spec.ts`.
- [x] 8.2 Export what `design.md` lists from `index.ts`, leaving handlers and the adapter internal. Verify with `pnpm --filter @pimiento/backend-store-application run build`.

## 9. gRPC contract

- [x] 9.1 Add `packages/backend/apps/store/store-grpc` as `@pimiento/backend-store-store-grpc`, copying the package files of `@pimiento/backend-price-currency-grpc` and pointing `generate:proto` at `proto/store/store/v1/store.proto`. Add that proto from `design.md`, and re-export the generated types from `src/index.ts`. Verify with `pnpm install` and `pnpm --filter @pimiento/backend-store-store-grpc run build`, then read `src/generated/store/store/v1/store.ts` and confirm that `StoreServiceService` has the four methods.

## 10. gRPC service

- [x] 10.1 Add `packages/backend/services/store-grcp` as `@pimiento/backend-store-grcp`, copying the package files of `@pimiento/backend-price-grcp` and depending on the store application and contract. `turbo.json` lists the three `PIMIENTO_STORE_*` variables. `.env.example` sets host `0.0.0.0` and port `50054`. Verify with `pnpm install` and `pnpm --filter @pimiento/backend-store-grcp run build`.
- [x] 10.2 Add `StoreGrpcErrorFilter` under `src/stores/adapter/grpc/filters`, with the table in `design.md`. Colocate a spec with one path per row. Each path asserts the thrown gRPC error type and its fixed details, and that no details contain the original message. The `INTERNAL` path also asserts that the cause is logged. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run src/stores/adapter/grpc/filters`.
- [x] 10.3 Add `StoreGrpcService` under `src/stores/adapter/grpc/services`, with `@UseErrorFilter(StoreGrpcErrorFilter)`, and `StoreGrpcContainerModule`. Colocate a spec with one nested `describe` per method: create, delete, find with ids and with none, update, and a propagated input port rejection. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run src/stores`.
- [x] 10.4 Add `buildStoreGrpcContainer`, `startStoreGrpcServer`, and `src/index.ts`, following the price service, binding the received logger to `loggerServiceIdentifier`, with specs that resolve the gRPC service, the logger, and each bus as singletons, and cover the bound address and a failed bind. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run src/adapter src/server`. Then start the dev tools and run `timeout 8 pnpm --filter @pimiento/backend-store-grcp run start`, which logs that it listens on `0.0.0.0:50054`. With the service running, call `Delete` with an unknown UUID using `grpcurl -plaintext -import-path packages/backend/apps/store/store-grpc/proto -proto store/store/v1/store.proto -d '{"id":"00000000-0000-4000-8000-000000000000"}' 127.0.0.1:50054 store.store.v1.StoreService/Delete`, and confirm that it answers `NotFound`.
- [x] 10.5 Add `knip.ts` entries for both new gRPC packages, with the ignored dependencies of their price counterparts. Verify with `pnpm run unused --no-config-hints`, which reports nothing in the new packages.

## 11. HTTP contract

- [x] 11.1 In `@pimiento/backend-http`, add the `Store`, `StoreCreation`, and `StoreUpdate` schemas, the three problem codes, and the store sentence in `info.description`. Export the three types. Extend `src/index.spec.ts` to check the schemas and codes. Verify with `pnpm --filter @pimiento/backend-http run build` and `pnpm --filter @pimiento/backend-http exec vitest run src/index.spec.ts`.

## 12. HTTP service

- [x] 12.1 Map `StoreInvalidError`, `StoreNameAlreadyUsedError`, and `StoreNotFoundError` in `ProblemHttpErrorFilter`, add their statuses to `buildProblemResponse`, and add their response objects. Extend the specs with each mapping. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/problems`.
- [x] 12.2 Add `buildHttpStore` and `StoreHttpController` under `src/stores/adapter/http`, with the routes, access checks, and OpenAPI decorators in `design.md`. Colocate specs. For each method, cover: authentication runs before the store input port; an `AccessTokenInvalidError` or `AccessForbiddenError` propagates with the store port uncalled; and the success result. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/stores`.
- [x] 12.3 Add the three store entries to `httpOperations`. Extend `buildHttpHonoApp.spec.ts` with: `DELETE /v1/stores/<uuid>` answering 405 with `Allow: GET, PATCH`; `GET /v1/stores` answering 405 with `Allow: POST`; the preflight for `/v1/stores/<uuid>` naming `GET, PATCH`; and a query string on `GET /v1/stores/<uuid>` refused. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/http/adapter/hono`.
- [x] 12.4 Add `StoreHttpContainerModule`. Load the store env, Prisma, and feature modules in `buildHttpContainer`, and add the three `PIMIENTO_STORE_*` names there and to `.env.example`, `turbo.json`, and the package dependencies. Extend the container spec to resolve `StoreHttpController`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/adapter/inversify/buildHttpContainer.spec.ts`. Then run `pnpm run start:dev` and the HTTP service, and check with `curl`: an admin token creates a store (201), reads it (200), and renames it (200). A member token reads it (200) and gets 403 `forbidden` on create. No token gets 401 `authentication-required`.

## 13. Documentation

- [x] 13.1 Add the store contract to the contract paragraphs of `AGENTS.md` and `docs/architecture/backend/grpc.md`. Verify by reading both against `design.md`.

## 14. Checks

- [x] 14.1 From the repository root, run `pnpm run lint`, `pnpm run test:uncommitted`, and `pnpm run unused --no-config-hints`. Turbo runs `build` before lint and tests, which regenerates the Prisma clients, protobuf output, and contract types, and typechecks.
