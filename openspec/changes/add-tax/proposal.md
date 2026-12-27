# Proposal

## Why

Pimiento can price a product and a shipping option, but nothing can say what tax an order owes. Tax differs by place, product, buyer and date, taxes build on each other, and some rates apply only once something is proven. A checkout needs one service that takes an order and answers its taxes. When more than one treatment is possible, it needs to see all of them, and what decides between them.

## What Changes

- Add the tax application package `@pimiento/backend-tax-application` at `packages/backend/apps/tax/application`. It owns the concept of a tax and the records that have no meaning without one: tax classes, tax zones, tax rules, and tax requirements. Everything belongs to a store.
- A store defines **tax zones** (included and excluded areas), **taxes** charged in them, and **relations** between taxes: one enters the base of another, is the base of another, is credited against another, or replaces another.
- A store defines ordered, dated **tax rules** for each tax. The first rule that matches a line decides whether it is taxed, and with which formula, or untaxed, and for which reason.
- A tax rule can name **tax requirements**: things to prove, described as steps. Tax does not follow the steps. The caller says whether a requirement is met.
- Add a **calculation** that takes the items of an order, physical or not, and its deliveries with their shipping charges. It answers every tax treatment each line can have, with the assumptions behind each one. Once nothing is unknown, it also answers the totals. It stores nothing and never picks a treatment.
- Add the gRPC contract package `@pimiento/backend-tax-grpc` with six services in `tax.tax.v1`: `TaxClassService`, `TaxZoneService`, `TaxService`, `TaxRuleService`, `TaxRequirementService`, and `TaxCalculationService`. The proposed files are in [contracts](contracts/tax/tax/v1/).
- Add the gRPC service `@pimiento/backend-tax-grcp`, and the listener `@pimiento/backend-tax-amqp`, which removes the taxes of deleted stores.
- Extract the ISO 3166 codes, now copied in price, fulfillment, and product, into the library `@pimiento/backend-iso-3166`.

Not in this change:

- Any HTTP operation.
- What a checkout does with several treatments: which one it charges, whether it waits, and any refund.
- Tracking the proof of a requirement, or storing its documents.
- Assigning a tax class to products, variants, and shipping options. That changes the product and fulfillment contracts, so it is a change of its own, and a checkout needs it before it can use tax. [Where the tax class comes from](design.md#where-the-tax-class-comes-from) describes it.
- Ready-made rates, US street-level rates, sales thresholds that accumulate over time, tax returns, and invoices.

## Capabilities

### New Capabilities

- `tax-class`: Name what a store sells for tax purposes.
- `tax-zone`: Describe the areas where taxes are charged, and decide whether an address is in one.
- `tax`: Define the taxes of a store, their rounding and effect, and how they combine.
- `tax-rule`: Decide how a tax treats a line, and with which formula.
- `tax-requirement`: Describe what must be proven before a tax rule applies.
- `tax-calculation`: Answer the possible taxes of an order, and its totals once nothing is unknown.

### Modified Capabilities

- None.

## Impact

- New packages `@pimiento/backend-tax-application`, `@pimiento/backend-tax-grpc` (`packages/backend/apps/tax/tax-grpc`), `@pimiento/backend-tax-grcp` (`packages/backend/services/tax-grcp`), `@pimiento/backend-tax-amqp` (`packages/backend/services/tax-amqp`), and `@pimiento/backend-iso-3166` (`packages/backend/libraries/iso-3166`).
- New database `pimiento_tax`.
- `@pimiento/backend-price-application`, `@pimiento/backend-fulfillment-application`, and `@pimiento/backend-product-application` import the ISO 3166 codes from the library. Their behavior does not change.
- `packages/backend/tools/docker`: the queues `tax.stores.events` and `tax.stores.events.dead`, and two Prometheus targets.
- Docs: `AGENTS.md`, `docs/setup.md`, and the gRPC, entity reference, and metrics pages.
- No existing gRPC contract and no HTTP route changes. No service calls tax yet.
