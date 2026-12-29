# Design

## Context

See [proposal.md](proposal.md) for the motivation.

The gRPC contract already has `CreateMany`, `DeleteMany`, `FindMany`, `FindOne`, and `Update` for each entity, and the tax application validates every write. This change adds a gateway and an administration on top. The hard part is the shape of the data: a tax rule holds a list of conditions of six kinds, and a treatment with nested variants.

## Goals / Non-Goals

**Goals:**

- Everything the tax contract can store can be read and written over HTTP without loss.
- A manager sets up a common case, such as one country with a general and a reduced rate, without meeting the advanced options.
- One set of rules: the tax application decides what is valid, and the gateway and the forms only shape it.

**Non-Goals:**

- Checking that a tax setup is legally right, or complete.

## Decisions

### Operations

They live in the `taxes` feature of the HTTP service. Every operation, reads included, declares `@UseGuard(StoreManagerOrAdminUserGuard)`. All paths start with `/v1/stores/{storeId}`.

| Path | `POST` and `GET` | `PATCH` and `DELETE` on `…/{id}` | List filters besides `ids` | Order |
| --- | --- | --- | --- | --- |
| `/tax-zones` | `TaxZoneService` | `TaxZoneService` | `nameLike` | name, then identifier |
| `/taxes` | `TaxService` | `TaxService` | `nameLike` | name, then identifier |
| `/tax-requirements` | `TaxRequirementService` | `TaxRequirementService` | `nameLike` | name, then identifier |
| `/taxes/{taxId}/tax-rules` | `TaxRuleService` | `TaxRuleService` | none | rank |

Tax rules are nested, because a rule means nothing without its tax and its rank orders it only there. Their list answers 404 `tax-not-found` when the store has no such tax, with the [missing parent](../../../docs/architecture/backend/http.md#missing-parents) check that other nested lists use.

A path must hold in every link. `UpdateTaxRuleRequest` gains `optional string tax_id = 8` and `DeleteManyTaxRuleRequest` `optional string tax_id = 3`. When set, a rule of another tax is `TAX_RULE_NOT_FOUND`. They are optional, so current callers keep working. The alternative, a `FindOne` in the gateway before each write, costs a call and puts a check in the gateway that the owner can make.

### JSON shapes

| Contract | JSON | Example |
| --- | --- | --- |
| `oneof` | An object with a `type`, as `GeoZone` has | `{"type":"percentage", …}` |
| Enum | Lowercase words joined by hyphens, as problem codes are | `"base-includes"`, `"half-up"` |
| `Decimal` | `{"decimals":2,"value":21}`, as prices are | 0.21 |
| Date | `yyyy-mm-dd` | `"2027-01-01"` |
| Unset field inside an item | `null` in an answer, missing or `null` in a request, so a client can send back what it read | `"provinceCode":null` |

In an update a missing field does not change. `areas`, `relations`, `steps`, `validity`, `match`, and `treatment` are replaced whole, as in the contract.

A rate is a fraction over HTTP: 21% is 0.21. Only the storefront speaks of percentages.

The OpenAPI document checks shapes and sizes. What depends on another record, such as a formula against the scope of its tax, is checked by the tax application and answers 400 `invalid-request`.

| List | At most |
| --- | --- |
| Areas of a tax zone | 500 |
| Relations of a tax, steps of a tax requirement | 20 |
| Conditions of a relation or a tax rule | 20 |
| Tax classes, tax requirements, or tax zones named in one place | 50 |
| Brackets of a rate, values of a text test | 50 |

These limits are of the HTTP API only. They bound the size of a body: `maxBodyBytes` is 128 KiB for tax zones and 64 KiB for the others.

### Problem codes

| Reason | Code | Status |
| --- | --- | --- |
| `TAX_ZONE_NOT_FOUND` | `tax-zone-not-found` | 404 |
| `TAX_ZONE_IN_USE` | `tax-zone-in-use` | 409 |
| `TAX_NOT_FOUND` | `tax-not-found` | 404 |
| `TAX_IN_USE` | `tax-in-use` | 409 |
| `TAX_RELATION_CYCLE` | `tax-relation-cycle` | 409 |
| `TAX_RULE_NOT_FOUND` | `tax-rule-not-found` | 404 |
| `TAX_RULE_RANK_ALREADY_USED` | `tax-rule-rank-already-used` | 409 |
| `TAX_REQUIREMENT_NOT_FOUND` | `tax-requirement-not-found` | 404 |
| `TAX_REQUIREMENT_IN_USE` | `tax-requirement-in-use` | 409 |
| `INVALID_TAX_ZONE`, `INVALID_TAX`, `INVALID_TAX_RULE`, `INVALID_TAX_REQUIREMENT` | `invalid-request` | 400 |

`INVALID_TAXABLE_ORDER` and `TAX_CURRENCY_MISMATCH` still have no code, because no operation calculates. A cycle is a conflict with the stored taxes, like `invalid-product-category-parent`.

### Search by name

`TaxZoneFindFilters`, `TaxRequirementFindFilters`, and `TaxFindFilters` gain `optional string name_like`, with the same rules as tax classes. Each table already has a B-tree index on `(store_id, name, id)`, which reads a page in order. Each gets a GIN index on `(store_id uuid_ops, name gin_trgm_ops)` for the filter: `TaxZone_store_id_name_trgm_idx`, `Tax_store_id_name_trgm_idx`, and `TaxRequirement_store_id_name_trgm_idx`.

Tax rules have no name filter. They are read by rank inside one tax, which the unique index on `(tax_id, rank)` serves, and a tax has tens of them.

### Pages

The `Taxes` section gets a layout with `TaxSectionNav`, as `Products` has:

| Route under `/admin/stores/[storeId]` | Page |
| --- | --- |
| `/taxes` | Taxes: list, live search, creation |
| `/taxes/[taxId]` | One tax: its settings, its relations, and its tax rules by rank |
| `/taxes/zones` and `/taxes/zones/[taxZoneId]` | Tax zones, and the areas of one |
| `/taxes/classes` | Tax classes, unchanged |
| `/taxes/requirements` and `/taxes/requirements/[taxRequirementId]` | Tax requirements, and the steps of one |

The `Taxes` entry of `storeSections` moves from `taxes/classes` to `taxes`. Static segments win over `[taxId]`, which is a UUID.

Zones, taxes, and requirements have a page of their own, so their lists use `LiveSearchField` with links, like shipping profiles. Tax classes are edited in place, so they keep the filter in the URL.

An empty tax list explains the order to work in, and links to each page: a zone, then a tax in it, then its rules.

### Forms

Each form sends only its own fields, so saving one never overwrites another. Lists that grow, such as areas, relations, conditions, brackets, and steps, are client components with add, remove, and reorder controls, like the options of a product. They submit indexed form fields, and a calculation reads those into a contract type. The Server Action never parses JSON that the browser built.

- **Area**: include or exclude, a country and a province with `GeoOptionSelect`, a city, and a postal code that is exact, a prefix, or a range. Several countries, provinces of a country, or postal codes can be picked at once, and each becomes an area. A zone such as the European Union has 27 countries, and nobody should add them one by one. The list groups areas under Included and Excluded.
- **Tax**: name, zone, place, effect, rounding, and whether it is never included. The scope is chosen at creation and shown read-only later. A tax for the whole order hides relations.
- **Tax rule**: name, rank, validity, tax classes, treatment, then conditions and requirements under an `Advanced` disclosure, which starts open when the rule has any.
- **Treatment**: percentage, brackets, amount per unit, untaxed with its category and reason, and follow the items. A tax for the whole order offers only the fixed fee and untaxed.
- **Rank**: a new rule proposes the highest rank plus 10. A rank already used is explained next to the field.

A percentage is typed as people write it, such as `21` or `5.2`. A calculation moves the point by text, never through a floating-point number, so 5.2 is the value 52 with 3 decimals. Contract rates have at most 8 decimals, so a percentage has at most 6. Amounts use the parser that prices use, and their currency comes from the currency list.

Tax words are hard, so every choice carries a plain label and a hint with an example. A place is asked as "Which address decides?", with choices such as "Where it is delivered". An effect of withholding is "The buyer keeps it and pays it to the tax office". The labels and hints live in `taxes/data`, one list for each enum.

The rule list reads as sentences, such as "21% on every line" or "4% for Books, from 1 January 2027", built by `describeTaxRule`. It says that the first rule that matches wins.

Selects of zones, classes, requirements, and related taxes read every page of the store with `readEveryHttpApiPage`, as the product page does for shipping profiles.

## Risks / Trade-offs

- [The tax rule form is large] → Split by variant, one component and one reader for each, with specs for each. The `Advanced` disclosure keeps the common case short.
- [A setup that is valid but wrong taxes nothing] → The rule list shows ranks and plain sentences, and an empty rule list says that the tax never applies. A preview is a change of its own.
- [Swapping two ranks takes three saves, because ranks are unique] → Ranks leave gaps, so moving one rule usually takes one. An operation that reorders all of them can come later.
- [A record made over gRPC can exceed the HTTP limits] → It is still listed. Saving that list from the administration needs it within the limits.
- [An edit replaces a whole list, so two managers can overwrite each other] → The same as product options and prices today.

## Migration Plan

Deploy tax with its indexes, then the HTTP service, then the storefront. Everything is additive, and rolling back removes the pages and operations without touching data.
