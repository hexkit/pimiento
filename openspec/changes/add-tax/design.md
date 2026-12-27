# Design

## Context

See [proposal.md](proposal.md) for the motivation.

No checkout or order application exists yet, so the contract is designed for a caller that is still to come. It already has the prices, the products, the chosen shipping options, and whatever it knows about the buyer.

## Goals / Non-Goals

**Goals:**

- One call per order, with everything the calculation needs in the request.
- An answer that is never a silent guess. Whatever is unknown shows up as several options or as a missing input.
- Rules as data, chosen from closed lists, so each one can be validated and explained.

**Non-Goals:**

- Deciding what to charge while something is unknown. That belongs to the caller.
- Legal correctness of what a store configures.
- Taxes whose bases contain each other, and "the greater of two rates".
- Currency conversion. A threshold or an amount per unit in another currency fails the calculation.

## Decisions

### The caller sends the whole order

`TaxCalculationService.Calculate` takes facts, not references to other services: tax calls neither product, price, nor fulfillment. The checkout has already loaded them, prices can be negotiated or discounted, and a calculation that depends on three other services fails whenever one of them does.

```text
CalculateTaxesRequest
├─ store_id, currency_code, currency_decimals, taxable_on
├─ seller_address
├─ buyer               kind, address, attributes
├─ items[]             id, tax_class_id, quantity, amount, amount_includes_tax, attributes
│  └─ supply           delivery_id | on_site { address } | remote
├─ deliveries[]        id, origin, destination
│  └─ charges[]        id, tax_class_id, amount, amount_includes_tax, attributes
└─ requirement_answers[]
```

**Physical or not is a question of place.** An `is_physical` flag would not say where to tax. Each item says how it reaches the buyer, and that gives the two places the tax rules look at:

| Supply | Examples | Origin | Destination |
| --- | --- | --- | --- |
| `delivery_id` | A chair, a book | Origin of the delivery | Destination of the delivery |
| `on_site` | Store pickup, a workshop | The site | The site |
| `remote` | A download, a subscription | Seller address | Buyer address |

**Shipping belongs to a delivery, not to the order.** An order can ship from two warehouses or to two countries. A charge is taxed where its delivery goes, and shipping that follows the goods follows only the goods it carries. A charge has its own type because it has no quantity and no supply of its own. To compare shipping options before the buyer chooses, the caller calculates once with each.

**Amounts are final.** An item carries the amount for its whole quantity, after the discounts of the store. The caller spreads an order discount over the items, because only it knows the rules of the discount. A bundle whose parts have different tax classes is several items.

**Facts beyond the structure are attributes**, such as `alcohol_litres` or `purchase_cost`: a key with a number, a text, or a flag. A new kind of fact needs no contract change. The cost is that a misspelled key is not refused when the tax rule is written. It shows up as a missing input in the first calculation that reads it. Alternative considered: a closed enum of facts, which changes the contract for every new law.

`taxable_on` is a calendar date and not a timestamp, because tax laws start on a date at the place of sale, and only the caller knows which date it is there.

### Where the tax class comes from

Tax cannot tell that an item is a vehicle, and does not try to. A `TaxClass` says it: the store creates tax classes such as Vehicles, Books, and Shipping, its tax rules name them, and each item and shipping charge of an order carries one in `tax_class_id`.

| Step | Who | What |
| --- | --- | --- |
| 1 | Store manager | Creates the tax class Vehicles in tax |
| 2 | Store manager | Creates the tax rule "Vehicles: 4%, needs the recognition" |
| 3 | Store manager | Assigns Vehicles to the product |
| 4 | Checkout | Copies the tax class of the product to the item |
| 5 | Tax | Matches the item with the tax rules of Vehicles |

Step 3 does not exist yet. A later change adds `tax_class_id` to products, to variants as an override, and to shipping options, each checked against tax when it is written. Until then only a caller that knows the tax class can send it.

The tax class says what the item is, never who buys it. A car is in Vehicles for every buyer, and the tax requirement covers what this buyer must prove.

The catalog's product categories and product types are not reused. A store arranges those for its shoppers, and moving a product to another menu must not change its tax. An item without a tax class gets the general rules, so a product that nobody classified is taxed at the general rate and not left untaxed.

### Ambiguity is part of the answer

Three things can be unknown, and they are answered in two ways:

| Unknown | Possible answers | Response |
| --- | --- | --- |
| Whether a tax requirement is met | Yes, no | One option for each |
| Whether the buyer is a consumer or a business | Two | One option for each |
| A field of an address, or an attribute | Unlimited | A missing input that names it |

A line answers `options`. Each option is a complete set of taxes with its amounts, and the `assumptions` that make it the right one. The options of a line exclude each other and cover every case. **The caller settles them by sending the order again with what it learned**, not by picking an index. The request is then the full record of why the answer is what it is, and two lines that depend on the same requirement cannot contradict each other.

`totals` is set only when every line has one option. A caller cannot mistake an open calculation for a final one.

Only what matters is asked. A condition that is certainly false ends the tax rule before anything unknown in it is considered, so a consumer is never asked for a VAT number, and an unknown buyer kind that changes nothing gives one option.

Alternatives considered:

- **One complete calculation for each scenario of the order.** Simpler to read, but it doubles with each unknown: ten vehicles without an answer would be 1,024 orders. By line it is 20 options.
- **A default treatment plus a list of better ones.** It makes tax choose, which this change leaves to the caller.
- **Failing until everything is known.** The buyer could never see that a reduced rate exists.

Only a shipping charge that follows several items can still multiply. Above 32 options, the line answers a missing input that names a requirement to settle first. It also names what to settle when one answer leads to a tax rule with an amount in another currency, because that option cannot be calculated.

### Example

A checkout in Madrid. The store has a rule of 4% for adapted vehicles that needs a recognition by the tax agency, 4% for books, shipping that follows the goods, and 21% for everything else. The caller sends no answer about the recognition.

| Line | Sent | Supply | Options |
| --- | --- | --- | --- |
| Adapted car | €20,000 | Delivery | Recognition met: 4%, €800. Not met: 21%, €4,200 |
| Book | €20.80, tax included | Delivery | 4%, €0.80 |
| E-book | €10.40, tax included | Remote | 4%, €0.40 |
| Workshop | €100 | On site | 21%, €21 |
| Courier | €50 | Its delivery | Met: 4%, €2.00. Not met: 21% on €49.95 and 4% on €0.05, €10.49 |

There are no totals yet. `tax_requirements` holds the recognition with its steps, so the checkout can show them. With the answer `met: true` for the car, every line has one option and the order totals €21,004.20. With `met: false` it totals €24,412.69.

### Model

```mermaid
erDiagram
  TaxZone ||--o{ Tax : "is charged in"
  Tax ||--o{ TaxRule : "is decided by"
  Tax ||--o{ TaxRelation : "combines through"
  TaxRelation }o--|| Tax : "refers to"
  TaxClass }o--o{ TaxRule : "limits"
  TaxRequirement }o--o{ TaxRule : "is needed by"
```

An exemption is an untaxed treatment, a deduction from the base is part of a percentage formula, and a deduction from a tax is a `CREDITS` relation. Each has one place.

### Determination: ordered rules, first match

For each line and each tax whose zone contains the tax's place, the tax rules are read by rank. The first one that is valid on the date and matches decides. A tax with no matching rule does not apply. Ranks are unique in a tax, so two rules never tie. Alternative considered: the most specific rule wins, which is hard to predict once rules combine tax classes, places, and buyers.

Every tax whose zone contains the address applies. Only an explicit `REPLACES` relation removes one. Conditions about places use tax zones instead of country lists, so "delivered elsewhere in the EU" is one zone defined once.

### Calculation: exact numbers, solved by segments

Amounts and rates are exact fractions of `bigint`, never floating point. The taxes are sorted by their relations. A write that would create a cycle is refused.

For an amount that includes tax, the net amount is unknown, and dividing by `1 + rate` fails with fixed amounts and thresholds. Between two thresholds every tax is a straight line over the net amount, so the engine splits the range at the thresholds and solves each segment. The amount sent is always preserved, and the rounding difference goes to the net amount. When a rate jumps at a threshold, some amounts have no solution. The engine then holds the higher rate of the taxes that reach that threshold, solves the line again, and repeats when another tax jumps over the amount. Every tax that is not held fits the net amount that is left. The option has the notice `NO_EXACT_NET_AMOUNT`.

An amount that includes tax contains the taxes that apply to that line, whatever they are. The buyer pays the same in every zone, and the net amount changes.

Bases stay exact while taxes compound, and only the results are rounded. A tax rounds for each line, or once for each rate in the order, as Japanese invoices do. The second one splits the rounded amount over the lines by largest remainder, so refunds and invoices add up. It needs every line, so it applies only to a settled answer. Before that, options are rounded by line and can differ from the settled amount by one unit.

### Requirements without verification tracking

Alternative considered: a `TaxVerification` entity with states, dates, and approvals. Tax knows what a requirement is, and the caller knows whether it is met. Tax then holds no personal data, needs no user reference, and does not decide who may approve a disability recognition. Tracking proofs can come later as its own concept, owned by whoever runs that process, with no change to `Calculate`.

gRPC callers are trusted, as [the trust boundary](../../../docs/architecture/backend/grpc.md#trust-boundary) describes. A public caller checks an answer before sending it, and never forwards `met`, the buyer kind, or an attribute that a browser claims.

### Layers and storage

Features in `src/`, each with `domain`, `application`, and `adapter`: `taxClasses`, `taxZones`, `taxes`, `taxRules`, `taxRequirements`, `taxCalculations`, `taxSchedules`, `storeEntityRefs`, `storeDirectory`, `env`, `prisma`, `uuid`, and the shared rules `taxConditions`, `truths`, `decimals`, `fields`, and `finds`.

- The engine is pure functions in `taxCalculations/domain/calculations`. `CalculateTaxesQuery` and its handler read the store's taxes and call them. `TaxCalculationInputPort` sends the query.
- Each entity has a management input port, a persistence output port with `findMany` and `findOne`, and a Prisma adapter with its `WhereInput` builder.
- `TaxSchedule` is what a calculation reads: the zones, taxes, rules valid on a date, tax classes, and requirements of a store. `TaxSchedulePersistenceOutputPort` reads it in one repeatable-read transaction. Five separate reads could mix a tax with the rules of a moment later.
- `conditions` and `treatment` are JSONB columns, always read and written whole, parsed with a zod schema on read. The tax classes, requirements, and zones that a rule or a relation names also have join tables with restricting foreign keys, so the database refuses to delete one in use. The adapter writes both in one transaction.
- Two concurrent writes could each add half of a relation cycle. An update that changes relations takes an advisory lock on the store before it reads the graph.
- `StoreEntityRef` and its tombstone follow [entity references](../../../docs/architecture/backend/entity-references.md). Every tax table cascades from the store.
- Nothing is cached in process memory.

### Contract

The protobuf files in [contracts/tax/tax/v1](contracts/tax/tax/v1/) are the proposal for the contract package. They follow [gRPC](../../../docs/architecture/backend/grpc.md): one package, one reason enum, `FindMany` and `FindOne` for each entity. `Calculate` reads no entity, so it is its own RPC.

- Numbers use one `Decimal` message, `value / 10^decimals`, as prices do.
- Relations are part of a tax, and areas part of a zone: neither has a meaning alone. Tax rules have their own service, because a tax can have many and they change one at a time.
- The scope of a tax and the scope of a requirement never change after creation, because rules and callers depend on them.

### Ports and configuration

| Service | gRPC | Metrics | Variables |
| --- | --- | --- | --- |
| `tax-grcp` | 50056 | 9474 | `PIMIENTO_TAX_DATABASE_URL`, `PIMIENTO_TAX_GRPC_HOST`, `PIMIENTO_TAX_GRPC_PORT`, `PIMIENTO_TAX_STORE_GRPC_ADDRESS` |
| `tax-amqp` | None | 9475 | `PIMIENTO_AMQP_URL`, `PIMIENTO_TAX_DATABASE_URL` |

### Hard cases

The model must express each of these real taxes. The rates are examples that test it, not data to ship.

| Case | Expressed with | Result |
| --- | --- | --- |
| Canary Islands, in Spain but outside its VAT | Excluded areas of a tax zone | IGIC only |
| Spanish _recargo de equivalencia_ on €100 | Two taxes without a relation | €21.00 and €5.20 |
| Spirits: excise by litre, then VAT | Unit formula, `BASE_INCLUDES` | The same taxes from the net price and from the price with tax |
| Tax on a tax | `BASE_IS` | 30% of €21.00 is €6.30 |
| Brazilian ICMS with IPI, for a consumer and a reseller | A rate that includes itself, a conditional relation | R$23.05 and R$21.95 |
| Brazilian ICMS-ST on R$534.04 | Base multiplier, `CREDITS`, a reported tax | R$52.02 |
| Tennessee, a sofa of $2,000 | Three taxes, slice brackets | $187 |
| Massachusetts, jeans of $200 | Slice brackets | $1.56, on $25 |
| New York, 2 × $109.99 and 1 × $110 | Whole bracket by unit | $0 and $4.40 |
| India, inside a state and between states | Same place condition, `REPLACES` | CGST and SGST, or IGST |
| Second-hand item sold at a profit and at a loss | Deduction from the base | VAT on the margin, and zero |
| EU buyer of an unknown kind | Tax requirement, untaxed treatment | Three options |
| Japanese invoice | Rounding by order | Rounded once for each rate |
| Professional withholding on €1,000 | Withheld tax | €1,000 + €210 − €150 |
| Tax holiday | Validity of a tax rule | Exempt inside, taxed outside |
| Colorado delivery fee | Tax with the scope of the order | $0.31 once |
| Shipping of mixed goods | Treatment that follows the items | A part at 21% and a part at 4% |

### What was checked

The specs of the tax application cover the example above, also from stored records, the [hard cases](#hard-cases), and about 34,000 amounts with tax included, all of which keep their amount. A spec of the gRPC service calculates through a real client.

## Risks / Trade-offs

- [A store configures no rule for a case, and a tax silently does not apply] → A line with no tax answers an option with an empty tax list, which a caller can tell from a zero rate or an exemption.
- [Compared amounts in conditions are the amounts sent, with or without tax] → Only the order amount condition does this. Thresholds for one unit are brackets, which compare the net amount.
- [ISO 3166-2 subdivisions nest, and codes match exactly] → A zone lists the level that callers send. A province missing from an address is asked for, never guessed.
- [Reading a whole schedule for each calculation] → Stores have tens of rules, not thousands. Measure before adding a shared cache.
- [US local rates by hand] → Out of scope. An external engine can sit behind an output port and answer the same contract.

## Migration Plan

Additive: a new database and two new processes that nothing calls yet. Rolling back removes them. The library extraction moves data between files and can be released alone.
