# Proposal

## Why

A tax class says what an item is for tax purposes, such as books or clothing, and tax rules are written against it. Every store defines its own, but only over gRPC, so an admin or a store manager cannot see or change them. The next change, `add-product-category-tax-class`, lets a product category name a tax class. Managers need a place to create them first.

## What Changes

- An admin or a manager of a store lists, creates, renames, and deletes its tax classes over the public HTTP API.
- The same in the storefront administration, in a new `Taxes` section of the store, with a search by name.
- `TaxClassService` finds tax classes by a part of their name, served by an index.

Not in this change:

- HTTP operations and pages for tax zones, taxes, tax rules, and tax requirements. `add-tax-administration` adds them.
- Anything that names a tax class from the catalog.

## Capabilities

### New Capabilities

- `tax-class-http-api`: Manage the tax classes of a store over the public HTTP API.
- `tax-administration`: Set up the taxes of a store in the storefront administration, starting with its tax classes.

### Modified Capabilities

- `tax-class`: Find tax classes by a part of their name. `add-tax` introduces this capability, so archive `add-tax` first.

## Impact

- `@pimiento/backend-tax-application` owns tax classes. It gains the name filter and a migration with a trigram index.
- `@pimiento/backend-tax-grpc` and `@pimiento/backend-tax-grcp`: one additive filter.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: four operations, three problem codes, and a `taxes` feature. The HTTP service now needs `PIMIENTO_HTTP_TAX_GRPC_ADDRESS`.
- `@pimiento/frontend-web`: a `taxes` feature and a `Taxes` store section.
- `packages/backend/tools/e2e`: a feature for tax classes.
- Docs: `AGENTS.md`, and the HTTP, frontend, and end-to-end pages.
