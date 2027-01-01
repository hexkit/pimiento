# Proposal

## Why

A fulfillment set says where a store delivers to, but nothing says where its goods leave from. Taxes depend on that place, and so will stock. Once a fulfillment set names its stock location, every shipping option leads to exactly one: a shipping option has one service zone, a service zone one fulfillment set, and a fulfillment set one stock location.

## What Changes

- The fulfillment application, `@pimiento/backend-fulfillment-application`, owns stock locations: a named place of a store with an address. A caller creates, finds, updates, and deletes them.
- **BREAKING** A fulfillment set names exactly one stock location of its store. Creating one without it is refused. Several fulfillment sets can share a stock location.
- A fulfillment set can be updated: its name, its stock location, or both. Today it can only be created and deleted.
- A stock location that a fulfillment set names cannot be deleted.
- An admin or a manager of the store does all of this over the public HTTP API and in the storefront administration.
- The seeder gives every seeded store a stock location.

Not in this change:

- Stock levels, reservations, and which products a stock location holds.
- The address where a store is established. That is a different place from the one its goods leave from, as [the design](design.md#origin-is-not-the-seller) explains.
- Store pickup, fulfillment providers, and sales channels, which Medusa also links to a stock location.
- Any calculation of taxes. `add-cart` adds carts, and a later change calculates their taxes with both.

## Capabilities

### New Capabilities

- `stock-location`: Name the places a store sends its goods from, each with an address.
- `fulfillment-set`: Tie each fulfillment set of a store to the stock location its goods leave from.
- `stock-location-http-api`: Manage the stock locations of a store, and the one of each fulfillment set, over the public HTTP API.
- `stock-location-administration`: Do the same in the storefront administration.

### Modified Capabilities

None. Fulfillment sets shipped without a spec, so `fulfillment-set` starts with the behavior this change adds.

## Impact

- `@pimiento/backend-fulfillment-application`: a `stockLocations` feature, a required column on `FulfillmentSet`, and a migration.
- `@pimiento/backend-fulfillment-grpc` and `@pimiento/backend-fulfillment-grcp`: a `StockLocationService`, `FulfillmentSetService.Update`, one new filter, and three reasons.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: five operations, a changed creation body, and two problem codes.
- `@pimiento/frontend-web`: a page for stock locations, and a stock location in the fulfillment set forms.
- `@pimiento/backend-seed` and `@pimiento/backend-e2e`: every fulfillment set they create needs a stock location.
- A store that already has fulfillment sets gets [a stock location without a real address](design.md#migration-plan), which a manager has to correct.
