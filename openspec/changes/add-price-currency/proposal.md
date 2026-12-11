# Proposal

## Why

Later prices, price lists, and exchange rates need a currency they can name. A currency is that record: a code, a symbol, a native symbol, a decimal-digit count, and a name. Callers need to create currencies, find them by code, change the mutable fields of one, and delete one. The code stays fixed after create. This follows [hexkit/pimiento#9](https://github.com/hexkit/pimiento/issues/9).

## What Changes

- Add the price application package `@pimiento/backend-price-application` at `packages/backend/apps/price/application`, with currency as its first feature.
- Add create-many, search by code, update, and delete. A create-many stores the currencies a caller submits. An update targets one currency by its code and writes only the mutable fields the caller submits. A delete targets one currency by its identifier.
- `code` is unique and does not change after create. `symbol` is unique on its own. `native_symbol` and `name` can repeat. A currency's `code` may match another currency's `symbol`, and a currency's own `code` and `symbol` may match each other.
- A valid `code` is 1 through 32 lowercase letters `a-z`, stored as submitted. A longer code is rejected and stores nothing. An empty `symbol`, `native_symbol`, or `name` is rejected. `decimal_digits` is an integer from 0 through 8. Any other count is rejected and leaves stored currencies unchanged.
- A create-many that repeats a stored `code`, or a create or update that repeats a stored `symbol`, fails and leaves the stored rows as they were. An update that keeps the current `symbol` succeeds. A delete of an identifier that is not stored fails. An update of a code that is not stored stores nothing and returns no currency.
- The write and any following read are separate. A read that overlaps an update can see the previous or the new mutable fields. `code` still identifies the same currency.
- Add the price gRPC service `@pimiento/backend-price-grcp` at `packages/backend/services/price-grcp`. Its `CurrencyService` exposes `CreateMany`, `Delete`, `Find`, and `Update`, and drives the currency input port. The listen address comes from the environment.

## Capabilities

### New Capabilities

- `currency`: Create currencies, find them by code, update the mutable fields of one, and delete one.

### Modified Capabilities

- None.

## Impact

- New package `@pimiento/backend-price-application` (`packages/backend/apps/price/application`): domain model, commands and queries, handlers, ports, a Prisma adapter, env and Prisma container modules, and a feature container module. Layout follows `@pimiento/backend-fulfillment-application`.
- New `Currency` table and a Prisma migration. `created_at` and `updated_at` stay on the database row.
- The price application environment carries a gRPC listen address. `PIMIENTO_PRICE_GRPC_HOST` and `PIMIENTO_PRICE_GRPC_PORT` sit next to `PIMIENTO_PRICE_DATABASE_URL`.
- New package `@pimiento/backend-price-grcp` (`packages/backend/services/price-grcp`): a protobuf contract, a gRPC service adapter, a container module, and a server. Layout follows `@pimiento/backend-fulfillment-grcp`. `start` runs the service and `start:dev` also starts the backend dev tools.
- No local price database container. That stays a follow-up issue named on #9.
