# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- `TaxCalculationService.Calculate` takes a whole order and stores nothing. It reads no other service, so the caller sends every fact.
- It answers several options for a line while it does not know whether a tax requirement is met or what kind of buyer it is, and names a missing input when it lacks a field of an address or an attribute. It answers totals only when every line has one option.
- `resolveCart` calculates the subtotals and the issues of an open cart, both for a read and for a completion.
- A shipping option leads to exactly one stock location, through its service zone and its fulfillment set. A cart can have several shipping methods, so several origins.
- A product answers the tax class it takes from its categories. A shipping option has none.
- A tax zone matches the province code of an address exactly, and its form offers every subdivision of a country, the ones that contain others too. A service zone matches the subdivision of an address and every one that contains it.
- The HTTP service waits 5 seconds for the cart service, and every handler has 4 to ask the other services.

## Goals / Non-Goals

**Goals:**

- The total is what the user pays, and a cart either answers the right one or none.
- A completed cart holds every fact that an invoice needs about its taxes.

**Non-Goals:**

- Estimating taxes before there is an address.

## Decisions

### Whether prices include taxes belongs to the price region

Every calculation needs `amount_includes_tax`, and no price says it. `PriceRegion` gains `prices_include_tax`. A store that sells in Spain and in the United States then shows 12.10 with taxes in one and 10.00 without them in the other, as shoppers expect in each.

Alternatives considered:

- **On each price.** Two prices of one cart could then disagree, and a shopper could not read a page of products.
- **On the store.** It would stop a store from selling in two places with different customs.
- **On the currency.** Two countries with the same currency can have different customs.

It covers the prices of product variants and of shipping options, because a shopper sees both added up.

The price regions that exist get `true`. Shoppers have only seen those prices as what they would pay, and a total that grows on its own is worse than a store that earns less until it corrects the setting. The gRPC field is optional when a price region is created, and unset means `true` too, so an old HTTP instance keeps working during a deployment. The HTTP API requires it.

### When taxes are calculated

An open cart is calculated when it has no other issue: it then has a currency, a price for everything, an address, and a shipping method for each item. Before that there is nothing right to answer, because both the origin and the destination decide. The cart has no `taxes` and no `total` until then, and a page shows the subtotals. Taxes are the last step of a resolution, after the prices, with one call for each cart that is ready.

`resolveCart` stays a pure function over what was read. A second one, `applyTaxes`, takes its answer and the calculation. The completion uses both, so what the user saw and what is completed follow the same rules.

### What the cart sends

| Field | Value |
| --- | --- |
| `currency_code`, `currency_decimals` | The currency of the cart |
| `taxable_on` | The current date in UTC |
| `items` | One for each item: the rounded subtotal, the quantity, and the tax class of its product |
| `items.delivery_id` | The shipping method with the shipping profile of the item |
| `deliveries` | One for each shipping method, with the address of its stock location, if known, as origin and the shipping address as destination |
| `charges` | The rounded amount of the shipping method, without a tax class |
| `amount_includes_tax` | `prices_include_tax` of the price region, for items and charges |
| `buyer.kind` | Consumer |
| `buyer.address` | The billing address, or else the shipping address |
| `seller_address` | Unset |

- **Shipping charges without a tax class** match the general rules, and the rule that makes shipping follow the goods, which is how most countries tax it.
- **The date is in UTC.** A store has no time zone. Around midnight, on a day when a rate changes, a cart can get the rate of the day before or after. The date is stored with a completed cart, so it can be explained.
- **The seller address** is only asked for when a tax rule looks at it. A stock location is not where a seller is established, so its address is not sent in its place.

### The origin of a shipping option

A shipping option answers `stock_location_id`, which the fulfillment application joins from its fulfillment set. The cart then asks for the stock locations once, instead of reading the fulfillment set of each service zone first. The field is an output only.

The stock location `Unknown location`, which a migration gave to the stores that had fulfillment sets before, has the country `ZZ`. The tax service refuses an order with a code that ISO 3166-1 never assigns, so the cart sends such an origin without any field. A store whose tax rules do not look at the origin, or that has no taxes, keeps selling. The others get `TAXES_UNKNOWN` until a manager writes the real address. A completed cart keeps the origin as the stock location had it.

### A region contains its provinces

The checkout sends the smallest subdivision, such as `TF` for Santa Cruz de Tenerife. A store that excludes the Canary Islands from a tax can pick the whole community, `CN`, in the form of a tax zone. With an exact match no address is ever there, and the store charges the tax of the mainland without anyone noticing. So the tax application matches like the service zones do, with `listIso3166SubdivisionLineage` of `@pimiento/backend-iso-3166`, which it already depends on:

| The area names | The address names | The address is |
| --- | --- | --- |
| A subdivision | The same one, or one inside it | There |
| A subdivision | One that contains it | Undecided, and its province is missing |
| A subdivision | Any other | Not there |

The condition that compares the provinces of two places follows the same rule: they are the same when one contains the other. A stock location can name only its community.

Alternative considered: offering only the smallest subdivisions in the form. The tax zones that exist would stay wrong, and a store would pick two provinces where it means one community.

### Nobody has proved anything yet

When the answer has several options because of tax requirements, the cart asks again with every one of them as not met. Nobody has shown a proof, so the buyer pays the rate without it. A store that grants a reduced rate has to do it outside Pimiento for now.

An answer can name more requirements than the first one did, so the cart asks up to 3 times within its deadline. It never picks an option by its place in the list.

### Taxes that cannot be calculated

| Answer of the tax service | The cart |
| --- | --- |
| A missing field of the shipping or the billing address, and nothing else | Issue `ADDRESS_INCOMPLETE`, no total |
| Any other missing input, or options left after 3 calls | Issue `TAXES_UNKNOWN`, no total |
| `TAX_CLASS_NOT_FOUND`, `TAX_REQUIREMENT_NOT_FOUND`, `TAX_CURRENCY_MISMATCH`, `INVALID_TAXABLE_ORDER` | The same, and the reason is logged with the store |
| `UNAVAILABLE` or the deadline | Fails with `TAX_SERVICE_UNAVAILABLE`, as for the other services |

`ADDRESS_INCOMPLETE` is for the user to fix. The tax service names the place and the field it misses, and the destination and the buyer are addresses of the user. It is a postal code that is missing, or has five digits where the last four decide, or a region in the place of a province. An address without a postal code stays valid, because most taxes do not need it.

The issues of `TAXES_UNKNOWN` are for the store to fix, so the user still sees the cart and what it says, and can change it. A tax class that was just deleted also ends here until the product application hears about it.

A store without taxes gets an answer without any, and a total that is the sum of its subtotals. Stores that have not defined their taxes keep working.

### What a cart answers

- `taxes`: one entry for each tax, rate, and whether the prices include it, with its name, its rate or the kind of its exemption, the taxable amount, and the amount. They are the sums of the lines. A tax that changes no amount is left out of the HTTP API and kept in the gRPC contract.
- `total`: the payable amount of the tax service, which is the gross amount without what the buyer withholds.
- `prices_include_tax`, so a page can write "Includes" or "Plus" before each tax.

The total is no longer the sum of the subtotals, so `total` changes its meaning in both contracts. Nothing that is deployed reads it. Alternative considered: a second total beside the old one. Every reader would have to know which one a shopper pays.

### What a completed cart keeps

```prisma
model CartTaxLine {
  id                      String              @id @default(uuid()) @db.Uuid
  cart_id                 String              @db.Uuid
  cart                    Cart                @relation(fields: [cart_id], references: [id], onDelete: Cascade)
  /// Neither is set for a fee of the whole order.
  cart_item_id            String?             @db.Uuid
  cart_shipping_method_id String?             @db.Uuid
  tax_id                  String              @db.Uuid
  tax_rule_id             String              @db.Uuid
  name                    String
  effect                  CartTaxEffect
  is_included             Boolean
  /// Neither the rate nor the category is set for a fixed amount.
  rate_value              BigInt?
  rate_decimals           Int?
  untaxed_category        CartUntaxedCategory?
  untaxed_reason_code     String?
  untaxed_reason          String?
  taxable_amount_value    BigInt
  amount_value            BigInt
  amount_decimals         Int

  @@index([cart_id])
}
```

`Cart` gains `taxed_on`, `prices_include_tax`, and `total_value`. `CartShippingMethod` gains `stock_location_id` and the country, province, city, and postal code of its origin. All are set on completion, and only an open cart has them empty. A stock location can change its address afterwards, and the taxes must still be explained.

The lines are stored and not only the sums, because a refund of one item needs its own taxes. No row has a foreign key to the tax application, which owns the taxes and can delete them.

Carts that were completed before this change have no total. No user could complete one, so the migration refuses to run when there is any, instead of inventing it.

### Failures

`CartErrorReason` gains `TAX_SERVICE_UNAVAILABLE`, which the HTTP API answers as 503 `service-unavailable`. The issues are `address-incomplete` and `taxes-unknown` there.

In the checkout, `address-incomplete` opens the address again and says why right above its button. The form is long and the shopper is at its end, so they would not see a message at the top.

## Risks / Trade-offs

- [Reading a cart that is ready asks one more service, up to three times] → Only ready carts do. The calculation reads one database, and the deadline of the handler covers every call.
- [Every buyer is charged as a consumer without a proof] → The safe side for the store, which owes the tax. Business buyers need a VAT number that someone checks, which is a change of its own.
- [A store with a tax rule about the seller can sell nothing] → Its carts say so. An address for stores is the next step when a store needs one.
- [A cart that completes around midnight can change its total] → The completion is refused with `CART_AMOUNT_CHANGED`, and the user sees the new one.

## Migration Plan

1. Deploy price, with its migration, fulfillment, and tax.
2. Deploy cart, with its migration, with the address of the tax service.
3. Deploy the HTTP service, then the storefront.
4. Have each store check the setting of its price regions.

Rolling back the cart service leaves columns that the old one ignores.
