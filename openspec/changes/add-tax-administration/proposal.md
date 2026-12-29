# Proposal

## Why

The tax application can describe the taxes of a store in full, but only over gRPC. A store manager can neither see nor change them, and only the development seeder sets them up. `add-tax-class-administration` opens tax classes to admins and store managers. A tax class alone taxes nothing: the tax zones, taxes, tax rules, and tax requirements that use it need the same.

## What Changes

- An admin or a manager of a store lists, creates, changes, and deletes its tax zones, taxes, tax rules, and tax requirements over the public HTTP API.
- The same in the storefront administration, under the `Taxes` section, with forms for the areas of a zone, the relations of a tax, and the match and treatment of a tax rule.
- Tax zones, taxes, and tax requirements can be found by a part of their name, served by an index.
- A change or deletion of a tax rule can name its tax, and is refused when the rule belongs to another one.

The tax rules themselves do not change: what is valid, what a calculation answers, and what cannot be deleted stay as `add-tax` describes.

Not in this change:

- `TaxCalculationService` over HTTP, or a preview of the taxes of an order in the administration.
- Ready-made taxes for a country, and copying taxes between stores.
- Changing the scope of a tax or of a tax requirement, which the tax application does not allow.

## Capabilities

### New Capabilities

- `tax-http-api`: Manage tax zones, taxes, tax rules, and tax requirements over the public HTTP API.

### Modified Capabilities

- `tax-zone`, `tax`, `tax-requirement`: Find by a part of the name.
- `tax-rule`: Change or delete a tax rule through its tax.
- `tax-administration`: Pages for every tax entity.

`add-tax` introduces the first four and `add-tax-class-administration` the last one. Archive both before this change. It does not depend on `add-product-category-tax-class`.

## Impact

- Depends on `add-tax-class-administration`: the `taxes` features of the HTTP service and the storefront, `PIMIENTO_HTTP_TAX_GRPC_ADDRESS`, the reason table of `tax.tax.v1`, and the name filter validation of the tax application.
- `@pimiento/backend-tax-application`: three name filters, an optional tax in two commands, and a migration with three trigram indexes.
- `@pimiento/backend-tax-grpc` and `@pimiento/backend-tax-grcp`: additive fields.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: 16 operations, their schemas, and nine problem codes.
- `@pimiento/frontend-web`: pages and forms in the `taxes` feature.
- `packages/backend/tools/e2e`: features for each entity.
- Docs: the HTTP, gRPC, and frontend pages.
