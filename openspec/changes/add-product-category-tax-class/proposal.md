# Proposal

## Why

A tax class says what an item is for tax purposes, and tax rules are written against it. Nothing in the catalog names one, so a caller of the tax calculation has to know the tax class of every item by itself. Stores already group their products in categories, and most categories hold goods of one kind, such as clothing or notebooks. Setting the tax class once on a category, and letting everything below it inherit it, classifies a whole catalog in a few steps.

## What Changes

- A product category of `@pimiento/backend-product-application` can name one tax class of its store. It is optional when a category is created, and an update sets, replaces, or clears it.
- A category without a tax class inherits the one of its nearest ancestor that has one.
- A product inherits the tax class of its categories. When they lead to different ones, the most specific wins: the one set deepest in the category tree. A product has one tax class or none.
- The gRPC and HTTP answers of a category carry its own tax class and its effective one. The answers of a product carry its effective tax class. An effective tax class names the category it comes from.
- The tax application, `@pimiento/backend-tax-application`, announces the tax classes it creates and deletes on the topic exchange `tax-classes.events`, with the new events contract package `@pimiento/backend-tax-events`.
- The product application keeps an [entity reference](../../../docs/architecture/backend/entity-references.md) to tax classes. Deleting a tax class leaves its categories in place, without a tax class.
- The storefront category form offers the tax classes of the store. The category list and the product page show the effective tax class and where it comes from.
- The seeder gives a tax class to the seeded categories that match one.

This revises a decision of `add-tax`, whose design keeps product categories out of tax. [The design](design.md#categories-carry-the-tax-class) says why, and what a store must watch.

Not in this change:

- A tax class set on a product, a variant, or a shipping option.
- Any call from a checkout to the tax calculation.

## Capabilities

### New Capabilities

- `product-category-tax-class`: Set the tax class of a product category, and decide the effective tax class of categories and products.
- `tax-class-events`: Announce created and deleted tax classes to other applications.
- `tax-class-entity-ref`: Keep the product application's references to tax classes in step with tax.

### Modified Capabilities

- `tax-administration`: Set the tax class of a category, and show where the one of a product comes from. `add-tax-class-administration` introduces this capability, so archive it first.

## Impact

- Depends on `add-tax-class-administration`: the list of tax classes over HTTP, the `tax-class-not-found` code, and the tax class page.
- New package `@pimiento/backend-tax-events` at `packages/backend/apps/tax/tax-events`.
- `@pimiento/backend-tax-application`: an event output port. Its tables do not change.
- `@pimiento/backend-tax-grcp` and `@pimiento/backend-tax-amqp` publish events. The gRPC service now needs `PIMIENTO_AMQP_URL`, and does not start without the broker.
- `@pimiento/backend-product-application`: two tables, one nullable column, and a tax class directory. The product gRPC service now needs `PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS`.
- `@pimiento/backend-product-amqp` consumes the new queue `product.tax-classes.events`.
- `@pimiento/backend-product-grpc`: additive fields, and two new reasons in `ProductErrorReason`.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: the tax class of categories and products.
- `@pimiento/frontend-web`: the category and product pages, and the deletion prompt of a tax class.
- `packages/backend/tools`: broker definitions, the end-to-end suite, and the seeder.
- Docs: `AGENTS.md`, `docs/setup.md`, and the entity reference, CQRS, gRPC, HTTP, and frontend pages.
