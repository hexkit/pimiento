# Design

## Context

See [proposal.md](proposal.md) for the motivation.

The tax application and its gRPC service already create, find, rename, and delete tax classes, and refuse to delete one that a tax rule names. The HTTP service and the storefront know nothing about tax yet. This change adds that first connection, and later tax changes build on it.

## Goals / Non-Goals

**Goals:**

- Managing tax classes works like the other store resources, over HTTP and in the administration.
- The parts that the other tax entities will share are in place: the HTTP feature, the reason table, the name filter, and the store section.

**Non-Goals:**

- Showing which tax rules use a tax class. Tax rules have no page yet.

## Decisions

### Find tax classes by name

`TaxClassFindFilters` gains `optional string name_like = 3`, with the rules of every other name filter: at least 3 characters once trimmed, ignoring case, with `%`, `_`, and `\` escaped.

- Without the filter, the unique index on `(store_id, name)` already reads a page in order.
- With it, a new GIN index `TaxClass_store_id_name_trgm_idx` on `(store_id uuid_ops, name gin_trgm_ops)` answers both conditions. Its migration creates the `pg_trgm` and `btree_gin` extensions.

`isValidFindQuery` of the tax application learns the rule, so `add-tax-administration` can reuse it.

### HTTP

A new `taxes` feature in the HTTP service binds `TaxClassServiceClient` to `PIMIENTO_HTTP_TAX_GRPC_ADDRESS`. Every operation declares `@UseGuard(StoreManagerOrAdminUserGuard)`.

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/tax-classes` | `CreateMany` with one tax class | 201 `TaxClass` |
| `GET /v1/stores/{storeId}/tax-classes` | `FindMany` | 200 `TaxClassPage` |
| `PATCH /v1/stores/{storeId}/tax-classes/{taxClassId}` | `Update` | 200 `TaxClass` |
| `DELETE /v1/stores/{storeId}/tax-classes/{taxClassId}` | `DeleteMany` with one identifier | 204 |

| Domain | Reason | Code | Status |
| --- | --- | --- | --- |
| `tax.tax.v1` | `TAX_CLASS_NOT_FOUND` | `tax-class-not-found` | 404 |
| `tax.tax.v1` | `TAX_CLASS_NAME_ALREADY_USED` | `tax-class-name-already-used` | 409 |
| `tax.tax.v1` | `TAX_CLASS_IN_USE` | `tax-class-in-use` | 409 |
| `tax.tax.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `tax.tax.v1` | `INVALID_TAX_CLASS`, `INVALID_TAX_QUERY` | `invalid-request` | 400 |
| `tax.tax.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `TAX_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `tax.tax.v1` | Every other reason | none | |

The reason table is a record over the whole reason enum, so it maps every other reason to `undefined` explicitly. `add-tax-administration` fills them in.

### Storefront

A new `taxes` feature folder holds the page, with a `Taxes` entry in `storeSections`. The route is `/admin/stores/[storeId]/taxes/classes`, so the address stays the same when `add-tax-administration` adds pages beside it.

The page works like the tags and types of a product: one page of tax classes, a creation form, a rename form for each item, a two-step deletion, and a name filter kept in the URL as `nameLike`. A live search suits lists whose items have a page of their own to open. A tax class is edited in place, so the filter narrows the list instead. `readLiveSearchText` ignores a filter shorter than 3 characters, so an edited address shows the whole list and never an error.

The page explains what a tax class is, with an example, and that it changes no tax until a tax rule names it. A refusal because a tax rule names it is explained in words.

The Server Actions trim the name. Names are unique in a store exactly as written, and `Books` beside `Books ` would look like the same tax class twice.

`ProductPanel` and `ProductEditDisclosure` have nothing of a product in them. They move to `common/components` as `Panel` and `EditDisclosure`, so that the `taxes` feature uses them instead of copying their markup.

## Risks / Trade-offs

- [A tax class does nothing by itself until tax rules can be managed too] → The page says so. The seeder already creates tax rules for development.
- [The end-to-end suite cannot cover the refusal of a tax class in use, because no HTTP operation creates a tax rule yet, and the suite never calls gRPC to set up a scenario] → Specs of the HTTP service cover the code now. `add-tax-administration` adds the scenario.

## Migration Plan

Deploy tax with its index, then the HTTP service, then the storefront. Everything is additive, and rolling back removes the operations and the page without touching data.
