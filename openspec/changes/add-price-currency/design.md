# Design

## Context

See `proposal.md` for why. The requirements are `specs/currency/spec.md`.

There is no price package yet. `@pimiento/backend-fulfillment-application` is the reference for layout, CQRS, ports, Prisma, and tests. `pnpm-workspace.yaml` already includes `packages/backend/apps/*/*`, so the new package path is in the workspace. [hexkit/pimiento#9](https://github.com/hexkit/pimiento/issues/9) fixes the decisions below. A driving gRPC service and a local price database are follow-up issues, so nothing outside the application calls this concept yet.

## Goals / Non-Goals

**Goals:**

- Put the currency feature in a new `@pimiento/backend-price-application`, split into domain, application, and adapter.
- Dispatch create, update, and delete on the in-process command bus with `SyncTransportDeclaration`. Dispatch find-by-code and find-by-id on the query bus.
- Keep the code rule in the domain. The create handler enforces it. The input port enforces empty text and the decimal-digit count before dispatch.
- Give `code` and `symbol` separate unique indexes.

**Non-Goals:**

- A driving gRPC service, or a price Postgres service under `packages/backend/tools`.
- An integration test that two currencies cannot persist the same `code` or the same `symbol`. The follow-up database issue owns that.
- Price amounts, price lists, exchange rates, or a seed catalog.
- Create, update, or delete of more than one currency, or any change to `code` after create.
- An ISO 4217 check, a second transport, or one transaction around a write and the read that follows it.

## Decisions

### A new application package owns the concept

Create `packages/backend/apps/price/application` as `@pimiento/backend-price-application`. Currencies live in `src/currencies`. Putting them in the fulfillment application would mix a price catalog into fulfillment. Waiting for the gRPC service would hide the application behind a driving adapter this issue does not ask for.

Scaffold the package from the fulfillment application:

- `package.json` uses the same CQRS, Inversify, and Prisma dependency set. Peer dependencies stay `inversify` and `@inversifyjs/config`. Description is the price application. Repository directory is `packages/backend/apps/price/application`.
- Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore`.
- `src/generated/**` stays gitignored and ignored by lint and format. `build` runs `prisma generate` and then `tsc`.
- Local imports use a `.js` extension.
- `.env.example` defines `PIMIENTO_PRICE_DATABASE_URL`. `Environment` is `{ databaseUrl: string }`. `ProcessEnvironment` carries that one variable. `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, and `EnvContainerModule` follow the fulfillment env feature. This package has no listen address, so it does not copy the fulfillment gRPC host and port.
- `PricePrismaContainerModule` follows `FulfillmentPrismaContainerModule`: `@injectPrismaClient` with factory options, and the connection string comes from `EnvironmentService.get().databaseUrl`.
- `prisma.config.ts` reads `PIMIENTO_PRICE_DATABASE_URL` and points schema and migrations at `prisma/`.

Command bus identifier: `Symbol.for('price.CommandBus')`. Query bus identifier: `Symbol.for('price.QueryBus')`.

### The domain is an interface plus a code rule

`Currency` is an interface: `id`, `code`, `symbol`, `native_symbol`, `decimal_digits`, `name`. `created_at` and `updated_at` stay on the Prisma model, the same way `ServiceZone` keeps those columns off the domain interface. No existing domain model changes.

`CurrencyToCreate` and `CurrencyToUpdate` are interfaces. They are arguments of the input port. They are not bus messages. `CurrencyToUpdate` carries `id`, `symbol`, `native_symbol`, `decimal_digits`, and `name`. It omits `code`.

`CurrencyService` is a class in `src/currencies/domain/services` with no Inversify, Prisma, or CQRS decorators.

```ts
export class CurrencyService {
  public isValidCode(code: string): boolean {
    return /^[a-z]{1,32}$/.test(code);
  }
}
```

`isValidCode('usd')` and `isValidCode` of 32 `a` characters are true. `isValidCode('')`, `isValidCode('USD')`, `isValidCode('us d')`, `isValidCode('usd1')`, `isValidCode('us-d')`, and `isValidCode` of 2693 `a` characters are false. The application stores a valid code as submitted. It does not lowercase the value.

32 is the longest text value a single-column btree index can store on PostgreSQL's default 8 kB page. A 2693-byte text value exceeds that index row. A code is lowercase `a-z`, one byte per letter, so 32 letters fit the unique index and 2693 letters do not. Rejecting the longer code in `isValidCode` makes the failure `CurrencyInvalidError` and leaves the table unchanged. A hash unique index would store longer codes, and it would stop Prisma from reporting the `code` target the adapter maps. The length bound keeps that unique index on `code`.

`CreateCurrencyCommandHandler` constructs `CurrencyService` and calls `isValidCode` with the command `code`. A false result throws `CurrencyInvalidError` and does not call the persistence port. Update, search, and delete do not call it. Checking only in the input port would let a command sent on the bus store an invalid code. Lowercasing would change a value the spec stores as submitted.

### One currency per use case, and code is immutable

Decorate only the classes the buses route. Import `reflect-metadata` from each command and query module.

| Class | Identifier | Carries |
| --- | --- | --- |
| `CreateCurrencyCommand` | `price.currency.create` | `id`, `code`, `symbol`, `native_symbol`, `decimal_digits`, `name` |
| `UpdateCurrencyCommand` | `price.currency.update` | `id`, `symbol`, `native_symbol`, `decimal_digits`, `name` |
| `DeleteCurrencyCommand` | `price.currency.delete` | `id` |
| `CurrencyFindByCodeQuery` | `price.currency.findByCode` | `code` |
| `CurrencyFindByIdQuery` | `price.currency.findById` | `id` |

Command handlers use `@CommandHandler` and `transports: [new SyncTransportDeclaration()]`. Each query handler uses `@QueryHandler` and implements `CqrsQueryHandler` for its query, returning `Currency | null`. Each handler is `@injectable()` and injects `CurrencyPersistenceOutputPort`. Delete, find-by-code, and find-by-id call that port. Create calls `CurrencyService.isValidCode` first. Update calls `update` with that one command and does not write a `code`. There is no `UpdateManyCurrencyCommand`.

A batch command, like service zones, fits a parent with child rows. A currency is one row, and the issue asks for one currency per use case.

### The input port checks text and decimal digits, then dispatches

`CurrencyManagementInputPort` is the class a future driving adapter depends on. It injects the command bus, the query bus, and a `UuidV4Generator` owned by this feature (`randomUUID()`, same role as the service-zone generator).

- `create` rejects an empty `symbol`, `native_symbol`, or `name`, and a `decimal_digits` that is not an integer from 0 through 2147483647, with `CurrencyInvalidError`, and sends nothing. Otherwise it generates one id, sends one `CreateCurrencyCommand`, then sends `CurrencyFindByCodeQuery` for that code and returns the query result, including `null`. It does not call `isValidCode`. It sends the command even when that check would reject the code.
- `update` applies those same checks, sends one `UpdateCurrencyCommand` without a `code`, then sends `CurrencyFindByIdQuery` for that id and returns the query result, including `null`.
- `delete` sends one `DeleteCurrencyCommand`.
- `findByCode` sends `CurrencyFindByCodeQuery` and returns the handler result, including `null`. It does not reject a code that fails `isValidCode`.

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
| Insert succeeds | `currency.create` | — |
| Insert hits the `code` unique index | Prisma `P2002` whose target is `code` | `CurrencyCodeAlreadyUsedError` |
| Insert hits the `symbol` unique index | Prisma `P2002` whose target is `symbol` | `CurrencySymbolAlreadyUsedError` |
| Update succeeds | `currency.update` for that `id`, writing `symbol`, `native_symbol`, `decimal_digits`, and `name` | — |
| Update hits the `symbol` unique index | Prisma `P2002` whose target is `symbol` | `CurrencySymbolAlreadyUsedError` |
| Update id is missing | Prisma `P2025` | `CurrencyNotFoundError` |
| Delete succeeds | `currency.delete` for that `id` | — |
| Delete id is missing | Prisma `P2025` | `CurrencyNotFoundError` |
| Search by code finds a row | `currency.findUnique` where `code` equals the query | returns `Currency` |
| Search by code finds no row | `findUnique` returns `null` | returns `null` |
| Find by id finds a row | `currency.findUnique` where `id` equals the query | returns `Currency` |
| Find by id finds no row | `findUnique` returns `null` | returns `null` |

The update data omits `code`. `id` and `created_at` stay as they are. Prisma sets `updated_at`. Handlers do not catch persistence errors.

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

Commit the initial migration under `prisma/migrations`. It creates the table, the primary key, and the two unique indexes. `code` is `varchar(32)`, so the column and its unique index accept every code `isValidCode` accepts. The generated client stays untracked. `decimal_digits` is a Prisma `Int`. The accepted count is an integer from 0 through 2147483647, the full non-negative range of that column. The input port rejects any other count as `CurrencyInvalidError` and does not send, so an out-of-range count does not reach the database and stored currencies stay unchanged.

### The write and the following read are separate dispatches

Create and update return the query that follows the command. That query can see a newer update of `symbol`, `native_symbol`, `decimal_digits`, and `name`, or miss the row if a delete has committed. `code` still identifies the same currency. This slice does not wrap the write and the read in one transaction, and it does not compare `updated_at`. A transaction around both would hide the overlap the spec allows.

### Composition

`CurrencyContainerModule` binds:

- `CreateCurrencyCommandHandler`, `UpdateCurrencyCommandHandler`, `DeleteCurrencyCommandHandler`, `CurrencyFindByCodeQueryHandler`, and `CurrencyFindByIdQueryHandler` with `.toSelf().inSingletonScope()`
- `CurrencyManagementInputPort` with `.toSelf().inSingletonScope()`
- `UuidV4Generator` with `.toSelf().inSingletonScope()`
- `currencyPersistenceOutputPortIdentifier` (`Symbol.for('price.CurrencyPersistenceOutputPort')`) to `CurrencyPersistencePrismaAdapter` in singleton scope

`CurrencyService` is not bound. The create handler constructs it.

`index.ts` exports domain types, application commands and queries, the error types, the input port, the env container module, the Prisma container module, the bus identifiers, and `CurrencyContainerModule`. Adapters and handlers stay inside the package.

A future driving service loads `EnvContainerModule`, `PricePrismaContainerModule`, and `CurrencyContainerModule`, then binds the price command bus and query bus. This change does not add that service.

## Risks / Trade-offs

- [The read after a write can return no currency, or mutable fields from a later update] → Create and update return that query result, including `null`. Callers tolerate either outcome. The spec states both.
- [A write that hits both unique indexes reports only one target] → The adapter maps the target Prisma returns. The other conflict remains for the next write. The spec covers that case.
- [Unique indexes are not exercised against Postgres in this change] → The migration creates both indexes. Unit tests mock `P2002` and `P2025`. The follow-up database issue adds the integration test.
- [The input port dispatches a code `isValidCode` would reject] → The create handler throws `CurrencyInvalidError` before the port call. The handler spec covers that path.
- [A decimal-digit count outside a Prisma `Int` cannot be stored] → Create and update reject a count below 0 or above 2147483647 as `CurrencyInvalidError` before dispatch. The column and the spec use that same range.

## Migration Plan

Add `Currency` to `prisma/schema.prisma` and create a Prisma migration. The package `build` script runs `prisma generate`. Deploy with the package `db:migrate` (`prisma migrate deploy`). The table starts empty, so there is no backfill. Rollback is reverting that migration before any caller depends on the table. No service changes in this change.
