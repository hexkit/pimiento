# Design

## Context

See `proposal.md` for why. The requirements are `specs/store/spec.md` and `specs/store-http-api/spec.md`.

`@pimiento/backend-price-application`, `@pimiento/backend-price-currency-grpc`, and `@pimiento/backend-price-grcp` are the newest application, contract, and driving service, and already use the shared bus identifiers from `@pimiento/backend-common`. This change copies their layout. `pnpm-workspace.yaml` already includes `packages/backend/apps/*/*` and `packages/backend/services/*`.

This change depends on `add-access-tokens`. The HTTP service authenticates with `AccessTokenInputPort` and lists operations in `httpOperations`, both of which that change adds. Archive and implement `add-access-tokens` first.

No process outside the HTTP service calls stores yet. The gRPC service exists because it was asked for: it gives back-office tools and other services an internal entry point. The HTTP service calls the store application in process, as it calls auth and mail.

## Goals / Non-Goals

**Goals:**

- A new `@pimiento/backend-store-application` with a `stores` feature split into domain, application, and adapter.
- Create, rename, and delete one store at a time, and find stores by many identifiers.
- Exact, unique names enforced by a unique index. Name rules live in the domain.
- A gRPC contract package and a gRPC driving service.
- Three HTTP operations behind access tokens, with an admin check on writes.

**Non-Goals:**

- Listing or paging stores, or a find by name.
- Deleting a store over HTTP.
- Case-insensitive or Unicode-normalized name uniqueness.
- Store ownership, members, or any per-store permission. The roles are global.
- Mapping price or fulfillment errors to gRPC status codes. Only the store service maps its errors in this change.
- Soft delete, or references from other tables to stores.

## Decisions

### A new application package owns the concept

Create `packages/backend/apps/store/application` as `@pimiento/backend-store-application`. Stores live in `src/stores`. No existing application fits: fulfillment, price, auth, and mail each own another concept.

Scaffold from the price application:

- `package.json` uses the same CQRS, Inversify, Prisma, and `@pimiento/backend-common` dependency set, with peer dependencies `inversify` and `@inversifyjs/config`. The description is the store application. The repository directory is `packages/backend/apps/store/application`.
- Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore`. `build` runs `prisma generate` and then `tsc`. `db:migrate` runs `prisma migrate deploy`.
- `.env.example` defines `PIMIENTO_STORE_DATABASE_URL=postgresql://pimiento:pimiento@localhost:5432/pimiento_store`, `PIMIENTO_STORE_GRPC_HOST=127.0.0.1`, and `PIMIENTO_STORE_GRPC_PORT=50054`. Ports 50051 through 50053 are fulfillment, price, and auth.
- `Environment` is `{ databaseUrl, grpcHost, grpcPort }`. `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, and `EnvContainerModule` follow the price env feature.
- `StorePrismaContainerModule` binds the store `PrismaClient`, built with `PrismaPg` from the environment's database URL, under `Symbol.for('store.PrismaClient')` with `toResolvedValue` in singleton scope. It does not use `@inversifyjs/prisma`: that package binds every client to one global symbol, and the HTTP service also loads the auth client. `prisma.config.ts` reads `PIMIENTO_STORE_DATABASE_URL`.

The local database is a new `pimiento_store` database on the existing `dev-db` container, as `pimiento_price` and `pimiento_auth` are. `packages/backend/tools` does not change.

### The domain is an interface plus name and identifier rules

`Store` is an interface: `id`, `name`. `created_at` and `updated_at` stay on the Prisma model. `StoreToCreate` is `{ name }` and `StoreToUpdate` is `{ id, name }`. Both are input port arguments, not bus messages.

`StoreService` (`src/stores/domain/services`), with no decorators:

```ts
const CONTROL_OR_LONE_SURROGATE_PATTERN: RegExp = /[\p{Cc}\p{Cs}]/u;
const EDGE_WHITE_SPACE_PATTERN: RegExp = /^\p{White_Space}|\p{White_Space}$/u;
const MAXIMUM_NAME_CODE_POINTS: number = 128;
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class StoreService {
  public isValidName(name: string): boolean {
    const codePointCount: number = [...name].length;

    return (
      codePointCount >= 1 &&
      codePointCount <= MAXIMUM_NAME_CODE_POINTS &&
      !CONTROL_OR_LONE_SURROGATE_PATTERN.test(name) &&
      !EDGE_WHITE_SPACE_PATTERN.test(name)
    );
  }

  public normalizeId(id: string): string | undefined {
    return UUID_PATTERN.test(id) ? id.toLowerCase() : undefined;
  }
}
```

`[...name]` counts code points, which is what PostgreSQL `varchar(128)` counts. `String.prototype.length` counts UTF-16 units and would reject 128 emoji.

Each check keeps a name the database would store differently from out of it:

- `\p{Cs}` rejects lone surrogates. JSON can carry them, and Node's UTF-8 encoder turns each into U+FFFD on the way to PostgreSQL. The stored name would then differ from the submitted one, and `Acme\uD800` would collide with `Acme\uFFFD`. With the `u` flag, a paired surrogate is one astral code point, so only a lone half matches. `String.prototype.isWellFormed()` would say the same, but it is ES2024 and the shared TypeScript configuration uses the ES2022 library.
- `\p{Cc}` rejects control characters. PostgreSQL text cannot hold U+0000, so a NUL would otherwise fail as a 500. Line feeds and tabs have no place in a display name either.
- `\p{White_Space}` at either edge rejects names like `Acme ` that look like `Acme`. It is the Unicode property, not `trim()`, because `trim()` also strips U+FEFF, which is not white space.

Only the hyphenated UUID form passes `normalizeId`. PostgreSQL also accepts other spellings of a UUID, so an identifier that the handler rejects could otherwise still match a row. Lowercasing makes `normalizeId` return what the database returns.

### One store per command

Decorate only the classes the buses route. Import `reflect-metadata` from each module.

| Class | Identifier | Carries |
| --- | --- | --- |
| `CreateStoreCommand` | `store.store.create` | `id`, `name` |
| `UpdateStoreCommand` | `store.store.update` | `id`, `name` |
| `DeleteStoreCommand` | `store.store.delete` | `id` |
| `StoreFindQuery` | `store.store.find` | `ids` |

The request asks to create stores, not batches, and the HTTP API creates one, so there is no create-many. The only mutable field is `name`, so `UpdateStoreCommand` requires it.

Handlers use `SyncTransportDeclaration` for commands and implement `CqrsQueryHandler` for the query. Each is `@injectable()`, constructs `StoreService`, and injects `StorePersistenceOutputPort`:

- `CreateStoreCommandHandler`: an invalid name throws `StoreInvalidError` without a port call. Otherwise it calls `create`.
- `UpdateStoreCommandHandler`: an id that `normalizeId` rejects throws `StoreNotFoundError`, and an invalid name throws `StoreInvalidError`, both without a port call. Otherwise it calls `update` with the normalized id.
- `DeleteStoreCommandHandler`: an id that `normalizeId` rejects throws `StoreNotFoundError` without a port call. Otherwise it calls `delete`.
- `StoreFindQueryHandler`: normalizes the ids, drops those that fail, and removes repeats. No id left returns `[]` without a port call. Otherwise it returns `findByIds`.

Handlers do not catch persistence errors.

### The input port reads after each write

`StoreManagementInputPort` injects the command bus, the query bus, and a feature `UuidV4Generator` (`randomUUID()`):

- `create({ name })` generates the id, sends `CreateStoreCommand`, then sends `StoreFindQuery({ ids: [id] })`. It returns the first store, or throws `StoreNotFoundError` when a concurrent delete removed it.
- `update({ id, name })` sends `UpdateStoreCommand`, then the same query for `id`. It returns the first store, or throws `StoreNotFoundError`.
- `delete(id)` sends `DeleteStoreCommand`.
- `findMany(ids)` sends `StoreFindQuery` and returns the result.
- `findById(id)` sends `StoreFindQuery({ ids: [id] })`, and returns the first store or throws `StoreNotFoundError`.

The write and the read are separate dispatches, like the price application. The read returns what is stored. A rename that commits between them shows in the result, and a delete makes it a missing-store failure.

### Three failures, mapped in the adapter

Errors under `src/stores/application/models`, all exported: `StoreInvalidError`, `StoreNotFoundError`, `StoreNameAlreadyUsedError`, and `StorePersistenceUnavailableError`, which carries the Prisma error as `cause`.

`StorePersistencePrismaAdapter` implements the port, receives `PrismaClient` through `@inject(prismaClientServiceIdentifier)`, the store identifier above, and is the only type that imports the generated client. Each write is one Prisma call and opens no transaction.

| Situation | Persistence call | Error |
| --- | --- | --- |
| Create | `store.create` with `id` and `name` | — |
| Create hits the `name` unique index | `P2002` | `StoreNameAlreadyUsedError` |
| Update | `store.update` where `id`, writing `name` | — |
| Update hits the `name` unique index | `P2002` | `StoreNameAlreadyUsedError` |
| Update id is not stored | `P2025` | `StoreNotFoundError` |
| Delete | `store.delete` where `id` | — |
| Delete id is not stored | `P2025` | `StoreNotFoundError` |
| Find | `store.findMany` where `id` is in the ids | returns `Store[]` |
| Any call cannot reach the database | `PrismaClientInitializationError`, or a known error with code `P1001`, `P1002`, `P1008`, `P1017`, or `P2024` | `StorePersistenceUnavailableError` |

A rename to the store's own name writes the same value to the same row, which the unique index allows. Prisma sets `updated_at` on that write, and that is acceptable.

```prisma
model Store {
  id         String   @id @default(uuid()) @db.Uuid
  name       String   @unique @db.VarChar(128)
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt
}
```

The initial migration creates the table, the primary key, and the unique index on `name`. The unique index compares bytes under the database collation's equality, which for PostgreSQL's deterministic collations is exact. So `Acme` and `acme` are distinct, as the spec says. A 128-code-point name is at most 512 bytes, well inside a btree index row.

### Composition

`StoreContainerModule` binds the four handlers, `StoreManagementInputPort`, and `UuidV4Generator` with `.toSelf().inSingletonScope()`, and binds `storePersistenceOutputPortIdentifier` (`Symbol.for('store.StorePersistenceOutputPort')`) to `StorePersistencePrismaAdapter` in singleton scope. `StoreService` is not bound.

`index.ts` exports `Store`, `StoreToCreate`, `StoreToUpdate`, the four messages, the three errors, `StoreManagementInputPort`, `EnvContainerModule`, `EnvironmentService`, `StorePrismaContainerModule`, and `StoreContainerModule`.

### gRPC contract and service

Create `packages/backend/apps/store/store-grpc` as `@pimiento/backend-store-store-grpc`, copied from `@pimiento/backend-price-currency-grpc`. The name follows `backend-<application>-<concept>-grpc`, so with an application and a concept both called store it repeats the word. `proto/store/store/v1/store.proto`:

```proto
syntax = "proto3";

package store.store.v1;

service StoreService {
  rpc Create(CreateStoreRequest) returns (CreateStoreResponse);
  rpc Delete(DeleteStoreRequest) returns (DeleteStoreResponse);
  rpc Find(FindStoreRequest) returns (FindStoreResponse);
  rpc Update(UpdateStoreRequest) returns (UpdateStoreResponse);
}

message CreateStoreRequest { string name = 1; }
message CreateStoreResponse { Store store = 1; }
message DeleteStoreRequest { string id = 1; }
message DeleteStoreResponse {}
message FindStoreRequest { repeated string ids = 1; }
message FindStoreResponse { repeated Store stores = 1; }
message UpdateStoreRequest { string id = 1; string name = 2; }
message UpdateStoreResponse { Store store = 1; }
message Store { string id = 1; string name = 2; }
```

`src/index.ts` re-exports the generated messages, `StoreServiceClient`, `StoreServiceServer`, and `StoreServiceService`.

Create `packages/backend/services/store-grcp` as `@pimiento/backend-store-grcp`, copied from `@pimiento/backend-price-grcp`. It keeps the existing `-grcp` spelling of the other services. It depends on the store application and the store contract. `turbo.json` lists the three `PIMIENTO_STORE_*` variables as the `start` environment. `.env.example` sets the host to `0.0.0.0` and the port to `50054`.

`StoreGrpcService` is `@Service(StoreServiceService)` with one `@RPC` per method, and `@UseErrorFilter(StoreGrpcErrorFilter)`. It injects `StoreManagementInputPort` and maps requests and results, sending nothing on a bus.

`StoreGrpcErrorFilter` (`src/stores/adapter/grpc/filters`) is an `ErrorFilter` from `@inversifyjs/grpc-core`, decorated with `@CatchError()` so it receives every error of the service. It throws the matching typed error from `@inversifyjs/grpc-core`, which the adapter turns into the status:

| Error | gRPC error | Status | Details |
| --- | --- | --- | --- |
| `StoreInvalidError` | `InvalidArgumentGrpcError` | `INVALID_ARGUMENT` | `invalid store` |
| `StoreNotFoundError` | `NotFoundGrpcError` | `NOT_FOUND` | `store not found` |
| `StoreNameAlreadyUsedError` | `AlreadyExistsGrpcError` | `ALREADY_EXISTS` | `store name already used` |
| `StorePersistenceUnavailableError` | `UnavailableGrpcError` | `UNAVAILABLE` | `store database unavailable` |
| any other error | `InternalGrpcError` | `INTERNAL` | `internal error` |

The status codes follow the meaning gRPC gives them:

- `INVALID_ARGUMENT` is for a request that is wrong whatever the stored state.
- `NOT_FOUND` and `ALREADY_EXISTS` depend on the stored state. A rename to a name another store holds is `ALREADY_EXISTS` too: a store with that name exists.
- `UNAVAILABLE` tells the caller to retry, because the database outage is transient.
- `INTERNAL` is reserved for broken invariants.

A malformed identifier is `NOT_FOUND`, not `INVALID_ARGUMENT`, because the spec makes it a missing store over HTTP as well.

The details are fixed text, so no error message reaches the caller. The filter logs every `INTERNAL` cause. `buildStoreGrpcContainer` binds the logger that `startStoreGrpcServer` receives to a `loggerServiceIdentifier`, as the HTTP service does, and the filter injects it. Without the filter, the adapter would answer `UNKNOWN` for every failure, which is what the price service does today.

The adapter looks for a filter along the error's class chain before it falls back to a catch-all `@CatchError()`. A typed error that the filter throws therefore reaches the adapter's own `GrpcError` filter, which sends the status, and never re-enters `StoreGrpcErrorFilter`. `StoreGrpcContainerModule` binds it as a singleton. `buildStoreGrpcContainer` loads the config module, `EnvContainerModule`, `StorePrismaContainerModule`, and `StoreContainerModule`, provides the buses through `CqrsProvider`, and loads the gRPC module. `startStoreGrpcServer` and `index.ts` follow the price service.

Add both packages to `knip.ts` with the same ignored dependencies as their price counterparts.

### HTTP contract

In `@pimiento/backend-http` `openapi/v1/openapi.json`:

- `Store`: `id` (`format: uuid`) and `name`, both required, `additionalProperties: false`.
- `StoreCreation` and `StoreUpdate`: `name` (`type: string`), required, `additionalProperties: false`. The schema checks only the type. The name rules stay in the domain and answer 422 `invalid-store`, as the email and password rules answer `invalid-user`.
- `Problem.code` gains `invalid-store`, `store-name-already-used`, and `store-not-found`.
- `info.description` mentions stores and their access rules.
- Export `Store`, `StoreCreation`, and `StoreUpdate` from `src/index.ts`.

### HTTP service

`src/stores/adapter/http/controllers/StoreHttpController.ts`, `@Controller('/v1/stores')`, injects `AccessTokenInputPort` and `StoreManagementInputPort`. Every method takes `@BearerToken()` and authenticates as its first statement:

| Method | Route | Access | Calls | Success |
| --- | --- | --- | --- | --- |
| `createStore` | `@Post('/')` | `authenticateAdmin` | `create({ name })` | 201 |
| `updateStore` | `@Patch('/:storeId')` | `authenticateAdmin` | `update({ id: storeId, name })` | 200 |
| `findStore` | `@Get('/:storeId')` | `authenticate` | `findById(storeId)` | 200 |

Each returns `buildHttpStore(store)`, and each declares `@OasTag('stores')`, `@OasSecurity({ bearerAuth: [] })`, its parameter and body, and its responses.

The validated body is resolved before the method runs. So an anonymous request with a schema-invalid body answers 400, not 401. It reads and changes nothing, and the schema is public at `/docs/spec`. Authenticating before anything that reads or writes a store is what the spec needs. Authenticating inside the method keeps every failure on the `ProblemHttpErrorFilter` path, with no guard or middleware answering on its own.

`ProblemHttpErrorFilter` maps `StoreInvalidError` to `invalid-store`, `StoreNameAlreadyUsedError` to `store-name-already-used`, and `StoreNotFoundError` to `store-not-found`. `buildProblemResponse` gains 422, 409, and 404 for them. `StorePersistenceUnavailableError` stays unmapped, so a database outage is `internal-error`, as the `Failure responses` rule already says for the auth database.

`httpOperations` gains `POST /v1/stores` (body), `PATCH /v1/stores/:storeId` (body), and `GET /v1/stores/:storeId` (no body). That gives the CORS methods, `Allow: GET, PATCH`, and the request shape middleware.

`StoreHttpContainerModule` binds the controller. `buildHttpContainer` loads the store `EnvContainerModule`, imported as `StoreEnvContainerModule`, plus `StorePrismaContainerModule` and `StoreContainerModule`, and adds `PIMIENTO_STORE_DATABASE_URL`, `PIMIENTO_STORE_GRPC_HOST`, and `PIMIENTO_STORE_GRPC_PORT` to its process environment names. The store environment builder needs all three, as the auth one does for the HTTP service today. `.env.example` and `turbo.json` of the HTTP service gain them, and `package.json` depends on `@pimiento/backend-store-application`.

## Risks / Trade-offs

- [`Acme` and `acme` can both exist] → The spec states exact comparison, and the unique index enforces it without an expression index Prisma cannot model. A case-insensitive rule is a later change: add a `lower(name)` unique index in raw migration SQL and map its constraint name.
- [The read after a write can miss the store] → A concurrent delete makes create or rename answer `store-not-found`. The spec states it, and the write still happened.
- [An anonymous caller learns the schema-invalid case before authentication] → The response carries no store data, and the schema is already public.
- [The store application's environment demands gRPC variables in the HTTP service] → This copies the auth application's shape. Splitting the environment per driving adapter is a change across every application.
- [No process calls the gRPC service yet] → It is small, and internal callers will need it. Its spec names the checks a caller must make.
- [The unique index is not exercised against PostgreSQL in unit tests] → Adapter specs mock `P2002` and `P2025`. The migration creates the index.

## Migration Plan

Add the `Store` model and an initial migration. `start:dev` runs the root `db:migrate`, which runs `prisma migrate deploy` in the new package against `pimiento_store`. Deploy the migration before the HTTP service and the gRPC service. The table starts empty. Rollback is removing the store modules from the HTTP service and dropping the gRPC service from the deploy. The table can stay.
