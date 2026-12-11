# Design

## Context

See `proposal.md` for why. The requirements are `specs/currency/spec.md`.

`@pimiento/backend-fulfillment-application` is the reference for layout, CQRS, ports, Prisma, and tests, and `@pimiento/backend-fulfillment-grcp` is the reference for a driving service. `pnpm-workspace.yaml` already includes `packages/backend/apps/*/*` and `packages/backend/services/*`, so both package paths are in the workspace. [hexkit/pimiento#9](https://github.com/hexkit/pimiento/issues/9) fixes the decisions below. A local price database is a follow-up issue, so the service starts against a database an operator provisions.

## Goals / Non-Goals

**Goals:**

- Put the currency feature in a new `@pimiento/backend-price-application`, split into domain, application, and adapter.
- Dispatch create-many, update, and delete on the in-process command bus with `SyncTransportDeclaration`. Dispatch find-by-code and find-by-id on the query bus.
- Keep the code and decimal-digit rules in the domain. The command handlers enforce them. The input port enforces empty text before dispatch.
- Give `code` and `symbol` separate unique indexes.
- Expose create-many, delete, find, and update through a gRPC driving service that calls the input port.

**Non-Goals:**

- A price Postgres service under `packages/backend/tools`.
- An integration test that two currencies cannot persist the same `code` or the same `symbol`. The follow-up database issue owns that.
- Price amounts, price lists, exchange rates, or a seed catalog.
- A change to `code` after create, or an update of more than one currency.
- An ISO 4217 check, a second transport, or one transaction around a write and the read that follows it.

## Decisions

### A new application package owns the concept

Create `packages/backend/apps/price/application` as `@pimiento/backend-price-application`. Currencies live in `src/currencies`. Putting them in the fulfillment application would mix a price catalog into fulfillment. Waiting for the gRPC service would hide the application behind a driving adapter this issue does not ask for.

Scaffold the package from the fulfillment application:

- `package.json` uses the same CQRS, Inversify, and Prisma dependency set. Peer dependencies stay `inversify` and `@inversifyjs/config`. Description is the price application. Repository directory is `packages/backend/apps/price/application`.
- Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore`.
- `src/generated/**` stays gitignored and ignored by lint and format. `build` runs `prisma generate` and then `tsc`.
- Local imports use a `.js` extension.
- `.env.example` defines `PIMIENTO_PRICE_DATABASE_URL`, `PIMIENTO_PRICE_GRPC_HOST`, and `PIMIENTO_PRICE_GRPC_PORT`. `Environment` is `{ databaseUrl, grpcHost, grpcPort }`. `ProcessEnvironment` carries those three variables. `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, and `EnvContainerModule` follow the fulfillment env feature, listen address included.
- `PricePrismaContainerModule` follows `FulfillmentPrismaContainerModule`: `@injectPrismaClient` with factory options, and the connection string comes from `EnvironmentService.get().databaseUrl`.
- `prisma.config.ts` reads `PIMIENTO_PRICE_DATABASE_URL` and points schema and migrations at `prisma/`.

Command bus identifier: `Symbol.for('price.CommandBus')`. Query bus identifier: `Symbol.for('price.QueryBus')`.

### The domain is an interface plus a code rule

`Currency` is an interface: `id`, `code`, `symbol`, `native_symbol`, `decimal_digits`, `name`. `created_at` and `updated_at` stay on the Prisma model, the same way `ServiceZone` keeps those columns off the domain interface. No existing domain model changes.

`CurrencyToCreate` and `CurrencyToUpdate` are interfaces. They are arguments of the input port. They are not bus messages. `CurrencyToUpdate` carries a mandatory `code` that names the currency, plus an optional `symbol`, `native_symbol`, `decimal_digits`, and `name`. It omits `id`.

`CurrencyService` is a class in `src/currencies/domain/services` with no Inversify, Prisma, or CQRS decorators.

```ts
export class CurrencyService {
  readonly #maximumDecimalDigits: number = 8;

  public isValidCode(code: string): boolean {
    return /^[a-z]{1,32}$/.test(code);
  }

  public isValidDecimalDigits(decimalDigits: number): boolean {
    return (
      Number.isInteger(decimalDigits) &&
      decimalDigits >= 0 &&
      decimalDigits <= this.#maximumDecimalDigits
    );
  }
}
```

`isValidCode('usd')` and `isValidCode` of 32 `a` characters are true. `isValidCode('')`, `isValidCode('USD')`, `isValidCode('us d')`, `isValidCode('usd1')`, `isValidCode('us-d')`, and `isValidCode` of 2693 `a` characters are false. The application stores a valid code as submitted. It does not lowercase the value.

`isValidDecimalDigits` is true for 0 and for 8. It is false for -1, 9, and 1.5. The bound is a domain rule, so a count outside it never reaches the database.

32 is the longest text value a single-column btree index can store on PostgreSQL's default 8 kB page. A 2693-byte text value exceeds that index row. A code is lowercase `a-z`, one byte per letter, so 32 letters fit the unique index and 2693 letters do not. Rejecting the longer code in `isValidCode` makes the failure `CurrencyInvalidError` and leaves the table unchanged. A hash unique index would store longer codes, and it would stop Prisma from reporting the `code` target the adapter maps. The length bound keeps that unique index on `code`.

`CreateManyCurrencyCommandHandler` constructs `CurrencyService` and calls `isValidCode` and `isValidDecimalDigits` with every currency of the command. A false result throws `CurrencyInvalidError` and does not call the persistence port, so one invalid currency stores none. `UpdateCurrencyCommandHandler` calls `isValidDecimalDigits` with the command count when that count is defined. Search and delete call neither. Checking only in the input port would let a command sent on the bus store an invalid code. Lowercasing would change a value the spec stores as submitted.

### A batch create, and one currency per update and delete

Decorate only the classes the buses route. Import `reflect-metadata` from each command and query module.

| Class | Identifier | Carries |
| --- | --- | --- |
| `CreateManyCurrencyCommand` | `price.currency.createMany` | `currencies`, each an `id`, `code`, `symbol`, `native_symbol`, `decimal_digits`, and `name` |
| `UpdateCurrencyCommand` | `price.currency.update` | a `CurrencyFindQuery`, plus an optional `symbol`, `native_symbol`, `decimal_digits`, and `name` |
| `DeleteCurrencyCommand` | `price.currency.delete` | `id` |
| `CurrencyFindQuery` | `price.currency.find` | `codes` |
| `CurrencyFindByIdQuery` | `price.currency.findById` | `id` |

`CreateCurrencyCommand` is a type alias of `Currency`. It travels inside `CreateManyCurrencyCommand` and is not dispatched on its own.

Command handlers use `@CommandHandler` and `transports: [new SyncTransportDeclaration()]`. Each query handler uses `@QueryHandler` and implements `CqrsQueryHandler` for its query. Each handler is `@injectable()` and injects `CurrencyPersistenceOutputPort`. Delete, find-by-code, and find-by-id call that port and return its result. Create-many validates every currency first. Update validates the count when that count is defined, then calls `update` with that one command. There is no `UpdateManyCurrencyCommand` and no `DeleteManyCurrencyCommand`.

A batch create fits a catalog load, where a caller submits many currencies at once. An update and a delete name one currency, so they carry one.

### The input port rejects empty text, then dispatches

`CurrencyManagementInputPort` is the class the driving adapter depends on. It injects the command bus, the query bus, and a `UuidV4Generator` owned by this feature (`randomUUID()`, same role as the service-zone generator).

- `createMany` rejects an empty `symbol`, `native_symbol`, or `name` on any submitted currency with `CurrencyInvalidError`, and sends nothing. Otherwise it generates one id per currency, sends one `CreateManyCurrencyCommand`, then sends one `CurrencyFindQuery` for the submitted codes and returns that query result. It does not call `isValidCode` or `isValidDecimalDigits`. It sends the command even when those checks would reject a currency.
- `update` rejects an empty `symbol`, `native_symbol`, or `name`, builds one `CurrencyFindQuery` for that code, sends one `UpdateCurrencyCommand` carrying that query and the optional mutable fields, then sends the same query and returns its first result or `null`.
- `find` sends one `CurrencyFindQuery` and returns the handler result. It does not reject a code that fails `isValidCode`.
- `delete` sends one `DeleteCurrencyCommand`.

The input port assigns a UUID version 4 before create. The Prisma `id` is also a UUID primary key with a database default.

### Four failures, mapped in the adapter

Error classes live under `src/currencies/application/models/` and are part of the package export:

- `CurrencyInvalidError` is the invalid-currency failure.
- `CurrencyNotFoundError` is the missing-currency failure.
- `CurrencyCodeAlreadyUsedError` is the code-already-used failure.
- `CurrencySymbolAlreadyUsedError` is the symbol-already-used failure.

`CurrencyPersistencePrismaAdapter` implements the output port, receives `PrismaClient` through `@injectPrismaClient`, and is the only type that imports the generated Prisma client. It maps rows to `Currency`. One write touches one table, so the adapter uses one Prisma call and does not open a transaction.

| Situation | Persistence call | Error |
| --- | --- | --- |
| Create-many stores the submitted currencies | `currency.createMany`, one row per currency | — |
| Create-many of no currencies | no Prisma call | — |
| A create hits the `code` unique index | Prisma `P2002` whose target is `code` | `CurrencyCodeAlreadyUsedError` |
| A create hits the `symbol` unique index | Prisma `P2002` whose target is `symbol` | `CurrencySymbolAlreadyUsedError` |
| Update succeeds | `currency.updateMany` where `code` is in the query codes, writing only the defined mutable fields | — |
| Update hits the `symbol` unique index | Prisma `P2002` whose target is `symbol` | `CurrencySymbolAlreadyUsedError` |
| Update code is not stored | `updateMany` matches no row | — |
| Delete succeeds | `currency.delete` for that `id` | — |
| Delete id is missing | Prisma `P2025` | `CurrencyNotFoundError` |
| Search by codes finds rows | `currency.findMany` where `code` is in the codes | returns `Currency[]` |
| Search by codes finds no row | `findMany` returns no row | returns no currency |
| Find by id finds a row | `currency.findUnique` where `id` equals the query | returns `Currency` |
| Find by id finds no row | `findUnique` returns `null` | returns `null` |

The update data omits `code` and `id`, and omits every mutable field the caller left undefined. `created_at` stays as it is. Prisma sets `updated_at`. Handlers do not catch persistence errors.

A code-based write goes through `updateMany`, because a Prisma unique where input accepts equality filters only and `code` is not the primary key. `updateMany` reports no row matched, so an update of a code that is not stored raises no `P2025`. The input port returns no currency for it instead. The adapter still maps `P2025` to `CurrencyNotFoundError` on the delete path.

Postgres reports one unique violation when a write collides with both indexes. The adapter maps the target Prisma returns. The other collision remains for the next write.

Prisma model:

```prisma
model Currency {
  id             String   @id @default(uuid()) @db.Uuid
  code           String   @unique @db.VarChar(32)
  symbol         String   @unique
  native_symbol  String
  decimal_digits Int
  name           String
  created_at     DateTime @default(now())
  updated_at     DateTime @updatedAt
}
```

Commit the initial migration under `prisma/migrations`. It creates the table, the primary key, and the two unique indexes. `code` is `varchar(32)`, so the column and its unique index accept every code `isValidCode` accepts. The generated client stays untracked. `decimal_digits` is a Prisma `Int`, a wider column than the accepted range. The handlers reject a count outside 0 through 8 as `CurrencyInvalidError` before the port call, so an out-of-range count does not reach the database and stored currencies stay unchanged.

### The write and the following read are separate dispatches

Create-many and update return the query that follows the command. That query can see a newer update of `symbol`, `native_symbol`, `decimal_digits`, and `name`, or miss the row if a delete has committed. `code` still identifies the same currency. This slice does not wrap the write and the read in one transaction, and it does not compare `updated_at`. A transaction around both would hide the overlap the spec allows.

### Composition

`CurrencyContainerModule` binds:

- `CreateManyCurrencyCommandHandler`, `UpdateCurrencyCommandHandler`, `DeleteCurrencyCommandHandler`, `CurrencyCodeFindQueryHandler`, and `CurrencyFindByIdQueryHandler` with `.toSelf().inSingletonScope()`
- `CurrencyManagementInputPort` with `.toSelf().inSingletonScope()`
- `UuidV4Generator` with `.toSelf().inSingletonScope()`
- `currencyPersistenceOutputPortIdentifier` (`Symbol.for('price.CurrencyPersistenceOutputPort')`) to `CurrencyPersistencePrismaAdapter` in singleton scope

`CurrencyService` is not bound. The create-many handler constructs it.

`index.ts` exports domain types, application commands and queries, the error types, the input port, the env container module, the Prisma container module, the bus identifiers, and `CurrencyContainerModule`. Adapters and handlers stay inside the package.

### A driving gRPC service calls the input port

Create `packages/backend/services/price-grcp` as `@pimiento/backend-price-grcp`, scaffolded from `@pimiento/backend-fulfillment-grcp`:

- `package.json` keeps the fulfillment gRPC dependency set and depends on `@pimiento/backend-price-application`. It does not declare `dotenv` directly. `@inversifyjs/config-dotenv` already brings it, and knip reports a direct dependency no source file imports.
- Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.lintstagedrc.json`, `.gitignore`, and `.npmignore`. `build` runs `generate:proto` and then `tsc`. `start` runs `node ./lib/index.js`. `start:dev` also depends on `@pimiento/backend-tools#start:dev`.
- `turbo.json` lists `PIMIENTO_PRICE_DATABASE_URL`, `PIMIENTO_PRICE_GRPC_HOST`, and `PIMIENTO_PRICE_GRPC_PORT` as the `start` environment.
- `.env.example` sets the host to `0.0.0.0` and the port to `50052`, so the listener does not collide with the fulfillment service on `50051`.

`proto/price/currency/v1/currency.proto` declares `package price.currency.v1` and `service CurrencyService` with `CreateMany`, `Delete`, `Find`, and `Update`. `UpdateCurrencyRequest` marks `symbol`, `native_symbol`, `decimal_digits`, and `name` optional, so a request carries the code and only the mutable fields the caller set. `UpdateCurrencyResponse` carries an optional currency. `src/generated/**` stays gitignored and ignored by lint and format, and `build` regenerates it.

`CurrencyGrpcService` is `@Service(CurrencyServiceService)` and each method is `@RPC` with the generated method name. It injects `CurrencyManagementInputPort`, maps each request to a `CurrencyToCreate`, a `CurrencyToUpdate`, or find properties, and maps each result back to a message. It sends no command, query, or event itself. A find with no code sends an empty find query, so that read carries no criteria. An update whose following read finds no currency returns an empty response.

`CurrencyGrpcContainerModule` binds `CurrencyGrpcService` with `.toSelf().inSingletonScope()`.

`buildPriceGrpcContainer` loads a config module that reads `.env` and then the process environment, followed by `EnvContainerModule`, `PricePrismaContainerModule`, and `CurrencyContainerModule`. It provides the buses through `CqrsProvider`, binds `commandBusIdentifier`, `eventBusIdentifier`, and `queryBusIdentifier`, and then loads the gRPC container module.

`startPriceGrpcServer` builds that container, reads `EnvironmentService.get()`, builds an `InversifyGrpcJsAdapter`, and binds `grpcHost` and `grpcPort` with insecure credentials. `index.ts` runs it and logs the bound address.

The knip workspace config gives the new package the same two ignored dependencies as the fulfillment service: `@bufbuild/protobuf`, imported by generated code, and `ts-proto`, the protoc plugin.

## Risks / Trade-offs

- [The read after a write can return no currency, or mutable fields from a later update] → Create-many and update return that query result. Callers tolerate either outcome. The spec states both.
- [A write that hits both unique indexes reports only one target] → The adapter maps the target Prisma returns. The other conflict remains for the next write. The spec covers that case.
- [Unique indexes are not exercised against Postgres in this change] → The migration creates both indexes. Unit tests mock `P2002` and `P2025`. The follow-up database issue adds the integration test.
- [The input port dispatches a code `isValidCode` would reject] → The create-many handler throws `CurrencyInvalidError` before the port call. The handler spec covers that path.
- [An update of a code that is not stored reports no failure] → `updateMany` matches no row, and the input port returns no currency. The gRPC response is empty. The spec states it.
- [A decimal-digit count outside the accepted range can be stored] → The handlers reject a count below 0 or above 8 as `CurrencyInvalidError` before the port call. The domain service owns that bound and the spec uses the same range.
- [The service has no local database to start against] → The price database container is a follow-up issue. `start:dev` still runs the root `db:migrate`, so it fails until that container exists.

## Migration Plan

Add `Currency` to `prisma/schema.prisma` and create a Prisma migration. The package `build` script runs `prisma generate`. Deploy with the package `db:migrate` (`prisma migrate deploy`). The table starts empty, so there is no backfill. Rollback is reverting that migration before any caller depends on the table. The gRPC service reads its listen address from `PIMIENTO_PRICE_GRPC_HOST` and `PIMIENTO_PRICE_GRPC_PORT`, so rolling the service back is dropping that package from the deploy and leaving the migration in place.
