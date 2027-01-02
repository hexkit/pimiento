# Proposal

## Why

A store can define its taxes, and the tax service can calculate them, but nothing asks it to. A cart answers the prices as the store wrote them, so nobody knows what a shopper has to pay. That has to be settled before anyone can order: the user agrees to an amount, and a completed cart has to record the taxes in it.

## What Changes

- A store says for each price region whether its prices include taxes.
- An open cart with nothing else wrong answers its taxes and its total, calculated by the tax service on every read.
- **BREAKING** The total of a cart includes its taxes, and is not answered until they are known. The two subtotals stay as they are.
- A cart whose taxes cannot be calculated answers an issue, and cannot be completed. The issue says whether the address of the user lacks something or the store has to act.
- A tax zone that names a region covers the provinces in it, as a service zone does.
- Completing a cart needs the total with taxes, and stores every tax, the date it was calculated for, and where each delivery leaves from.
- A shipping option answers the stock location it sends from.
- The checkout review shows the taxes, and the page of a price region says whether its prices include them.

Not in this change:

- Buyers who are businesses. Every buyer is a consumer, and nobody can enter a VAT number.
- Proving a tax requirement, such as a disability recognition. None counts as met, so the buyer pays the rate without it.
- A tax class for shipping options, and an address for stores.
- Discounts.
- Saying on the product page whether a price includes taxes.

## Capabilities

### New Capabilities

- `cart-tax`: Say which taxes a cart has and how much they are.
- `price-region-http-api`: Say over the public HTTP API whether the prices of a price region include taxes.

### Modified Capabilities

- `cart`: The sum of a cart becomes its total, with taxes.
- `cart-completion`: The amount the user agrees to includes taxes, and the taxes are kept.
- `cart-http-api`: A cart answers its taxes.
- `tax-zone`: A region contains its provinces.
- `price-region`: A price region says whether its prices include taxes.
- `checkout-page`: The review shows the taxes.

## Impact

- `@pimiento/backend-cart-application`, `@pimiento/backend-cart-grpc`, and `@pimiento/backend-cart-grcp`: a `taxes` feature over the client of `@pimiento/backend-tax-grpc`, one migration, and `PIMIENTO_CART_TAX_GRPC_ADDRESS`.
- `@pimiento/backend-price-application`, its contract, and its service: one column and one field.
- `@pimiento/backend-fulfillment-application`, its contract, and its service: one field of a shipping option.
- `@pimiento/backend-tax-application`: how an address matches a tax zone. Nothing that is stored changes.
- `@pimiento/backend-http`, `@pimiento/backend-http-service`, `@pimiento/frontend-web`, `@pimiento/backend-seed`, and `@pimiento/backend-e2e`.
- The backend part does not need `add-product-pages`, `add-cart-pages`, or `add-checkout-pages`. The review does.
