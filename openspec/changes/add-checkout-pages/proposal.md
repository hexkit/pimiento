# Proposal

## Why

A cart needs a shipping address and a shipping method before it can become an order. The HTTP API has both, but a shopper has no page to enter an address or to compare what it costs to send their items there.

## What Changes

- The storefront gets a checkout page for each open cart, with the address, the delivery, and a review of everything.
- The address form offers the regions of the country, as the cart needs them to find shipping options.
- The form starts with the address of the newest cart of the user that has one in the same country.
- The shopper chooses a shipping option for each group of items that is sent apart.
- The cart page links to it.

Not in this change:

- Placing an order. The review ends with the sum, and `add-orders` adds the button.
- Taxes. `add-cart-taxes` adds them to the review.
- An address book. Medusa keeps addresses for each customer. Here the last one used is enough until a user can have orders.

## Capabilities

### New Capabilities

- `checkout-page`: Say where a cart goes and how it is sent, and review it.

### Modified Capabilities

None.

## Impact

- `@pimiento/frontend-web`: a `checkout` feature. The country and region fields move from `fulfillment` to `common`, because shoppers use them too.
- `@pimiento/backend-iso-3166`: says whether a subdivision contains others.
- No change to the HTTP API.
- Needs `add-cart-pages`.
