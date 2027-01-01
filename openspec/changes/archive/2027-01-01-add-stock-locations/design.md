# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- `FulfillmentSet` has a name and a store. Its service zones hold the geo zones it delivers to, and the shipping options of a service zone belong to a shipping profile.
- `TaxCalculationService.Calculate` takes an `origin` and a `destination` for each delivery, and a separate `seller_address`.
- Medusa keeps stock locations in a module of their own, with the address in a second table, and links them to fulfillment sets. One stock location has many fulfillment sets, and a fulfillment set has one stock location.

## Goals / Non-Goals

**Goals:**

- From any shipping option, one path to one address, with nothing to choose on the way.
- The database refuses a fulfillment set whose stock location is missing or belongs to another store.

**Non-Goals:**

- A shared address model. Tax, fulfillment, and the cart each need different fields, and applications share no domain model.

## Decisions

### Stock locations live in fulfillment

Medusa's separate module serves inventory and sales channels, which Pimiento does not have. Here, only fulfillment sets name a stock location. In the same database a foreign key enforces that, with no entity references, events, or calls. If inventory becomes an application, it can refer to a stock location with an [entity reference](../../../docs/architecture/backend/entity-references.md).

### One path from a shipping option to an address

```mermaid
flowchart LR
  variant[Product variant] --> product[Product]
  product --> profile[Shipping profile]
  option[Shipping option] --> profile
  option --> zone[Service zone]
  zone --> set[Fulfillment set]
  set --> location[Stock location]
```

Every arrow leads to one entity, so a chosen shipping option gives one stock location. Three limits remain, and none of them is a gap in the model:

- **Before a shipping option is chosen there can be several.** A shipping profile can have options in different fulfillment sets, so an estimate has to be calculated once for each option. The tax contract already expects that.
- **A cart can have several stock locations**, one for each shipping method. Each is a delivery of its own, with its own origin.
- **A product can have no shipping profile.** It then has no shipping option and no stock location.

Medusa could reserve stock at a location other than the one of the shipping option, because its reservations looked at the locations of the sales channel. Pimiento has no second path to a stock location, and a future reservation must follow this one.

### Origin is not the seller

A stock location is where goods leave from. It answers the origin of a delivery, and not where the seller is established. A store in Spain that ships from a warehouse in Germany has a German origin and a Spanish seller address, and the two can lead to different taxes. The tax contract keeps them apart, as `origin` and `seller_address`.

The tax service asks for the seller address only when the answer depends on it: when a tax rule looks at the seller, or when nothing is delivered, as with a download. A stock location is therefore enough for delivered goods under rules about origin, destination, and buyer. A store needs an address of its own before the other cases work. Nothing in this change copies one into the other.

### Model

```prisma
model StockLocation {
  id              String           @id @default(uuid()) @db.Uuid
  name            String
  store_id        String           @db.Uuid
  store           StoreEntityRef   @relation(fields: [store_id], references: [id], onDelete: Cascade)
  company         String?
  address_1       String
  address_2       String?
  postal_code     String?
  city            String?
  province_code   String?
  country_code    String           @db.VarChar(2)
  phone           String?
  fulfillmentSets FulfillmentSet[]
  created_at      DateTime         @default(now())
  updated_at      DateTime         @updatedAt

  @@unique([id, store_id])
  @@index([store_id, name, id])
  @@index([store_id(ops: raw("uuid_ops")), name(ops: raw("gin_trgm_ops"))], map: "StockLocation_store_id_name_trgm_idx", type: Gin)
}
```

`FulfillmentSet` gains `stock_location_id String @db.Uuid`, an index on it, and a relation over `[stock_location_id, store_id]` to `[id, store_id]`:

- **The composite key** makes the database refuse a stock location of another store, as `PriceRegionCountry` does with its region.
- **`onDelete: NoAction`, not `Restrict`.** Deleting a store cascades to its stock locations and its fulfillment sets. `Restrict` checks at once and could refuse that, depending on which goes first. `NoAction` checks at the end of the statement, when both are gone.

| Medusa | Here |
| --- | --- |
| `StockLocation.name` | Same |
| `StockLocation.address`, optional and in its own table | Required, and columns of `StockLocation`. A stock location without an address answers nothing, and an address has no other owner. |
| `address_1`, `address_2`, `city`, `company`, `phone`, `postal_code` | Same |
| `country_code`, `province` | `country_code` and `province_code`, checked with `@pimiento/backend-iso-3166` like geo zones |
| `metadata` | Left out, as everywhere in Pimiento |
| Links to providers and sales channels | Left out |

Medusa requires only the first address line and the country. Here the province is required too when `hasIso3166Subdivisions` says the country has any. A tax zone of a province needs it, and otherwise a checkout would stop on a question that only the manager of the store can answer, not the shopper. When a tax rule needs the city or the postal code, the tax service names it as a missing input, and the administration form says that taxes may need both. The spec limits the length of each field, and the domain checks it, so the gRPC service refuses what the HTTP schema would.

### Layers

`src/stockLocations` follows `src/shippingProfiles`:

- **Domain**: `StockLocation`, with a `StockLocationAddress`, and the validation of its fields.
- **Application**: the create, update, and delete commands, `StockLocationFindQuery`, their handlers, `StockLocationManagementInputPort`, and `StockLocationPersistenceOutputPort`.
- **Adapter**: `StockLocationPersistencePrismaAdapter`, `StockLocationWhereInputFromFindFiltersBuilder`, and `StockLocationContainerModule`.

`src/fulfillmentSets` gains `UpdateFulfillmentSetCommand` and its handler. The create and update handlers look the stock location up in the store through `StockLocationPersistenceOutputPort` before they write. The store is resolved first, as today, so an unknown store is `STORE_NOT_FOUND` whatever the stock location is. A foreign key violation in the write means that one of the two was deleted meanwhile. The Prisma adapter tells which by the name of the constraint, as `ShippingOptionPersistencePrismaAdapter` does, because today it answers `STORE_NOT_FOUND` for every one. The delete handler of stock locations writes without counting the fulfillment sets first: the violation of the foreign key is the in-use failure, so a fulfillment set created at that moment on another instance is never missed.

### Contract

A new `stock_location.proto` in `@pimiento/backend-fulfillment-grpc`, in the same proto package:

| RPC | Fails with |
| --- | --- |
| `StockLocationService.CreateMany` | `STORE_NOT_FOUND`, `INVALID_STOCK_LOCATION`, `STORE_DIRECTORY_UNAVAILABLE` |
| `StockLocationService.FindMany`, `FindOne` | `INVALID_FULFILLMENT_QUERY` |
| `StockLocationService.Update` | `STOCK_LOCATION_NOT_FOUND`, `INVALID_STOCK_LOCATION` |
| `StockLocationService.DeleteMany` | `STOCK_LOCATION_NOT_FOUND`, `STOCK_LOCATION_IN_USE` |
| `FulfillmentSetService.CreateMany`, now | also `STOCK_LOCATION_NOT_FOUND` |
| `FulfillmentSetService.Update` | `FULFILLMENT_SET_NOT_FOUND`, `STOCK_LOCATION_NOT_FOUND` |

All of them can also fail with `FULFILLMENT_DATABASE_UNAVAILABLE`. `StockLocationFindFilters` has `ids`, `name_like`, and `store_ids`. `FulfillmentSetFindFilters` gains `stock_location_ids`, so a client finds what stops a deletion. `CreateFulfillmentSet` and `FulfillmentSet` gain `stock_location_id`. The address of an update replaces the whole address, so no field needs a nullable wrapper.

### HTTP

Every operation declares `@UseGuard(StoreManagerOrAdminUserGuard)`.

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/stock-locations` | `CreateMany` with one stock location | 201 `StockLocation` |
| `GET /v1/stores/{storeId}/stock-locations` | `FindMany` | 200 `StockLocationPage` |
| `PATCH /v1/stores/{storeId}/stock-locations/{stockLocationId}` | `Update` | 200 `StockLocation` |
| `DELETE /v1/stores/{storeId}/stock-locations/{stockLocationId}` | `DeleteMany` with one identifier | 204 |
| `PATCH /v1/stores/{storeId}/fulfillment-sets/{fulfillmentSetId}` | `FulfillmentSetService.Update` | 200 `FulfillmentSet` |

The list takes `nameLike`, `ids`, `page`, and `pageSize`, like the shipping profile list. The fulfillment set creation body requires `stockLocationId`, its answers carry it, and its list takes an exploded `stockLocationIds`.

| Reason | Code | Status |
| --- | --- | --- |
| `STOCK_LOCATION_NOT_FOUND` | `stock-location-not-found` | 404 |
| `STOCK_LOCATION_IN_USE` | `stock-location-in-use` | 409 |
| `INVALID_STOCK_LOCATION` | `invalid-request` | 400 |

### Storefront

A `Stock locations` page beside the shipping profiles, at `/admin/stores/[storeId]/stock-locations`, with a list, a name filter, and creation, update, and deletion forms. The fulfillment set creation form gains a select with every stock location of the store. When there is none, it links to the page that creates them. The fulfillment set page shows its stock location and lets a manager change it.

## Risks / Trade-offs

- [The origin of the fulfillment sets that exist is unknown] → The migration creates one stock location for each store that has any, named `Unknown location`, with the address line `Unknown address` and the country `ZZ`, which ISO 3166-1 never assigns. A nullable column would instead make every reader handle a fulfillment set without an origin forever. Nothing reads the origin yet, and a manager has to write the real address before taxes do.
- [Changing the address of a stock location changes the origin of every open cart that uses it] → Correct: the goods will leave from there. An order must copy the address, which is for the change that adds orders.
- [HTTP clients that create fulfillment sets break] → The storefront, the seeder, and the end-to-end suite are the only ones, and change here.

## Migration Plan

1. Deploy fulfillment with the migration, then the HTTP service, then the storefront. The migration adds the column, gives the fulfillment sets that exist the stock location of their store, and only then makes it required.
2. Have the managers of those stores replace the address of `Unknown location`.

Rolling back needs a migration that drops the column.
