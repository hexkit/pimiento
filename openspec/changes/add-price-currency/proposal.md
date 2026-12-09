# Proposal

## Why

Later prices, price lists, and exchange rates need a currency they can name. A currency is that record: a code, a symbol, a native symbol, a decimal-digit count, and a name. Callers need to create one currency, find it by code, change its mutable fields, and delete it. The code stays fixed after create. This follows [hexkit/pimiento#9](https://github.com/hexkit/pimiento/issues/9).

## What Changes

- Add the price application package `@pimiento/backend-price-application` at `packages/backend/apps/price/application`, with currency as its first feature.
- Add create, search by code, update, and delete. Each use case takes one currency.
- `code` is unique and does not change after create. `symbol` is unique on its own. `native_symbol` and `name` can repeat. A currency's `code` may match another currency's `symbol`, and a currency's own `code` and `symbol` may match each other.
- A valid `code` is 1 through 32 lowercase letters `a-z`, stored as submitted. A longer code is rejected and stores nothing. An empty `symbol`, `native_symbol`, or `name` is rejected. `decimal_digits` is an integer from 0 through 2147483647. Any other count is rejected and leaves stored currencies unchanged.
- Update or delete of an id that is not stored fails. A create that repeats a stored `code`, or a create or update that repeats a stored `symbol`, fails and leaves the stored row as it was. An update that keeps the current `symbol` succeeds.
- The write and any following read are separate. A read that overlaps an update can see the previous or the new mutable fields. `code` still identifies the same currency.

## Capabilities

### New Capabilities

- `currency`: Create one currency, find it by code, update its mutable fields, and delete it.

### Modified Capabilities

- None.

## Impact

- New package `@pimiento/backend-price-application` (`packages/backend/apps/price/application`): domain model, commands and queries, handlers, ports, a Prisma adapter, env and Prisma container modules, and a feature container module. Layout follows `@pimiento/backend-fulfillment-application`.
- New `Currency` table and a Prisma migration. `created_at` and `updated_at` stay on the database row.
- No driving gRPC service and no local price database container. Those stay follow-up issues named on #9.
