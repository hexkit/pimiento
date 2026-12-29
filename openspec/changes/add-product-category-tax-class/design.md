# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- A product category belongs to one store and has at most one parent. `mpath` holds the identifiers from the root to the category. A product has up to 50 categories.
- Tax classes belong to a store, in the tax database. A tax class that a tax rule names cannot be deleted.
- The product application already refers to shipping profiles with an entity reference whose foreign key is set to null on delete. This change repeats that pattern for tax classes.

## Goals / Non-Goals

**Goals:**

- One rule, in one place, that answers the tax class of any category or product.
- A deleted tax class never deletes or blocks a category.
- A manager can tell where the tax class of a product comes from.

**Non-Goals:**

- Overriding the tax class on a product or a variant. The field names leave room for it.

## Decisions

### Categories carry the tax class

`add-tax` keeps categories out of tax, because a store arranges them for its shoppers and moving a product to another menu must not change its tax. This change accepts that trade: classifying every product by hand is work that stores skip, and an item nobody classified silently gets the general rate.

The cost is real. Moving a category, or a product between categories, can change its tax. Two things limit it:

- A tax class is set explicitly on a category and is never derived from its name.
- The administration shows the effective tax class of each category and of the product, and the category it comes from, so the result of a move is visible.

What a tax class means does not change: it says what an item is, never who buys it.

### The most specific category wins

A category is a **source** when it has a tax class of its own.

- **Effective tax class of a category**: its own, or the one of its nearest ancestor that is a source, or none.
- **Effective tax class of a product**: take every source among the categories of the product and their ancestors. The deepest one wins. Without a source there is none.

Depth is that of the category where the tax class is set, not of the category the product is in. An inherited tax class says no more than where it was set.

| Categories of the product | Sources | Effective |
| --- | --- | --- |
| Clothing > Jackets | Clothing (depth 1): Clothing | Clothing |
| Paper > Notebooks, Gifts | Notebooks (depth 2): Notebooks; Gifts (depth 1): Bags | Notebooks |
| Gifts > Wrapped > Boxes, Paper > Notebooks | Gifts (depth 1): Bags; Notebooks (depth 2): Notebooks | Notebooks |
| Lighting | None | None |

Two sources can have the same depth. The tie goes to the first in the order categories are listed in: lowest rank, then name, then identifier. It is arbitrary, but it is stable, and a manager can change it with the rank. Alternatives considered:

- **Answer every tax class.** It hides nothing, but a product must have only one.
- **Refuse the write that causes a tie.** A category write would then have to check every product below it, under a lock on the store.

Inactive and internal categories count. Hiding a category from shoppers must not change the tax of its products.

### Worked out when read, in the application layer

The effective tax class is worked out on every find query. A stored copy would have to change with every category update, move, and deletion, and with every deleted tax class, across all the products below. The database applies the last one by itself (`ON DELETE SET NULL`), where no application code runs.

It is a business rule, so it lives in the domain and application layers, and the Prisma adapters know nothing about it:

- `findEffectiveTaxClass`, a pure function in `productCategories/domain/calculations`, takes the categories to look at and their ancestors, and answers the winning category and its tax class. One category or the many of a product are the same rule.
- `EffectiveTaxClassService`, in `productCategories/application/services`, reads the categories the function needs through `ProductCategoryPersistenceOutputPort.findMany`, with the identifiers that `mpath` lists. No port gets a new method.
- `ProductCategoryFindQueryHandler` and `ProductFindQueryHandler` call the service on the page they read.

The existing models stay as they are, apart from the tax class column of a category. `ClassifiedProductCategory` and `ClassifiedProduct` extend `ProductCategory` and `Product` with `effectiveTaxClass`, and are what the find queries and the input ports answer. The persistence ports keep answering the plain models. Several commands read through them, such as the removal of every product of a deleted store, and must not pay for a tax class they do not use.

The cost is at most one more read for a page of categories and two for a page of products, all by primary key, whatever the size of the page. A page where nothing has a category needs none. The reads share no transaction, so an answer given during a move can mix both trees. The next read is right, and nothing is stored from it.

### Contract

The effective tax class says which category it comes from. Without that, a manager who sees a wrong tax class on a product in several categories cannot tell which one to change.

| Where | Own | Effective |
| --- | --- | --- |
| `ProductCategory` over gRPC | `optional string tax_class_id = 13` | `EffectiveTaxClass effective_tax_class = 14` |
| `Product` over gRPC | None | `EffectiveTaxClass effective_tax_class = 25` |
| `ProductCategory` over HTTP | `taxClassId`, or `null` | `effectiveTaxClass`, or `null` |
| `Product` over HTTP | None | `effectiveTaxClass`, or `null` |

`EffectiveTaxClass` holds `product_category_id` and `tax_class_id`, and over HTTP `{"productCategoryId":"…","taxClassId":"…"}`. A category whose effective tax class names the category itself has its own.

`tax_class_id` stays free on a product for a later override. `CreateProductCategory` gains `optional string tax_class_id = 8`, and `UpdateProductCategoryRequest` gains `NullableString tax_class_id = 10`, like the parent category.

### Reference to tax classes

`TaxClassEntityRef` and `TaxClassEntityRefTombstone` follow [entity references](../../../docs/architecture/backend/entity-references.md). `ProductCategory.tax_class_id` is a nullable foreign key with `onDelete: SetNull`, and has an index, because the database looks the categories up by it when a reference goes away.

A reference does not know its store, so a write that names a tax class always asks tax, with the identifier and the store of the category, as [a reference that must belong to the same parent](../../../docs/architecture/backend/entity-references.md#a-reference-that-must-belong-to-the-same-parent) describes. A tax class of another store, an unknown one, and a malformed one are all `TAX_CLASS_NOT_FOUND`. When tax cannot be reached, the write fails with `TAX_CLASS_DIRECTORY_UNAVAILABLE` and changes nothing. A write that names no tax class, or clears it, never calls tax. `CreateManyProductCategoryCommand` carries a store for each category, so its handler resolves the tax classes of each store apart.

Features in `packages/backend/apps/product/application/src`, copied from their shipping profile counterparts:

- `taxClassEntityRefs`: the persistence port and its Prisma adapter, the add and remove commands, and `TaxClassEntityRefInputPort`.
- `taxClassDirectory`: `TaxClassDirectoryOutputPort`, its gRPC adapter over `TaxClassServiceClient`, and `TaxClassReferenceResolver`.

Only the gRPC service loads `taxClassDirectory`. The listener never resolves, so it does not need the address of tax.

There is no backfill. Tax classes created before this change have no reference, and the first category that names one adds it.

### Events of tax classes

| Event | Routing key and `subject` |
| --- | --- |
| created | `tax.tax-classes.created` |
| deleted | `tax.tax-classes.deleted` |

They go to the topic exchange `tax-classes.events` through `TaxClassEventOutputPort` and its CQRS adapter, after the change is committed. The contract package is `@pimiento/backend-tax-events`, for the whole tax application, like `@pimiento/backend-fulfillment-events`.

Tax classes also go away with their store, so `RemoveStoreEntityRefsCommandHandler` reads the tax classes of the stores, removes the stores, and announces the tax classes. The tax listener becomes a publisher for that, as the fulfillment listener already is. A `TaxClassRemovalContainerModule` gives the listener the two ports without the rest of the feature.

### HTTP

| Domain | Reason | Code | Status |
| --- | --- | --- | --- |
| `product.product.v1` | `TAX_CLASS_NOT_FOUND` | `tax-class-not-found` | 404 |
| `product.product.v1` | `TAX_CLASS_DIRECTORY_UNAVAILABLE` | `service-unavailable` | 503 |

No operation is added. The product service checks that the tax class belongs to the store of the path, not the gateway.

### Storefront

The category form gains a `SelectField` with every tax class of the store, read with `readEveryHttpApiPage` like the shipping profiles of a product, and `None` first. The hint of the field says that subcategories and products use it too, unless a more specific category has another, and that a category without one inherits it from above. When the store has no tax classes, the field links to the page that creates them. The category list shows a badge with the effective tax class, and the category it is inherited from.

The product page shows the effective tax class below the categories, read-only, with the path of the category it comes from. It reads that one name with `?ids=`, not every tax class of the store.

A deleted tax class stays on its categories until the product listener applies the event. In that short time its identifier has no name in the list. The pages then show no tax class instead of an identifier or an error, and saving the category form clears it. The form always sends its tax class, so a form opened before the deletion is refused even when only the name changed. Its message asks to choose another tax class.

Both pages read the tax service, and fail when it is down like they do for any other service they read.

Two deletion prompts change, because both deletions can now change the tax of products. The prompt of a tax class says that categories lose it and inherit the one above them, if any. The prompt of a category with an effective tax class says that its products no longer get it through that category. An inherited one counts too: a product that is only in Jackets has the tax class of Clothing through Jackets.

### Seeder

`createTaxSetup` runs before `createCatalog` and answers the identifiers of the tax classes by name. `SeedProductCategory` gains an optional tax class name:

| Store | Category | Tax class | Inherited by |
| --- | --- | --- | --- |
| Harbor and Pine | Clothing | Clothing | Jackets, Knitwear |
| Harbor and Pine | Backpacks | Bags | |
| Paper Lantern | Notebooks | Notebooks | |

Nothing in Circuit Alley matches a tax class, so its categories have none. The seeder already deletes categories before tax classes.

## Risks / Trade-offs

- [Rearranging categories changes tax] → Accepted, as [above](#categories-carry-the-tax-class). The administration shows the effective tax class.
- [Deleting a tax class can change the tax of products] → Tax refuses to delete one that a tax rule names, but that is not full protection. A category whose tax class no tax rule names gets the general rate, and once that tax class is deleted, it inherits from above, where a reduced rate may apply. The deletion prompt says so.
- [A lost deleted event leaves a stale tax class on a category] → The limit of every entity reference. A calculation that receives it answers tax-class-not-found instead of a wrong tax.
- [The tax gRPC service now depends on the broker to start] → The same as the auth, store, and fulfillment gRPC services.
- [Product now calls tax] → Only for writes that name a tax class. Tax calls store and nothing else, so there is no cycle.

## Migration Plan

1. Load the broker definitions with the new exchange and queues.
2. Deploy the tax services, which publish.
3. Deploy product: the tables and the nullable column, the listener, then the gRPC service.
4. Deploy the HTTP service, then the storefront.

Every schema and contract change is additive. Rolling back the services leaves an unused column and two unused tables.
