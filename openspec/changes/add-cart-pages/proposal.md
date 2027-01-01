# Proposal

## Why

A user can have a cart through the HTTP API, but no page of the storefront shows one. With a product page in place, a shopper should be able to put what they chose in a cart, see what it costs, and change their mind.

## What Changes

- The product page gets a button that adds the chosen variant to the cart of its store, with a quantity.
- A shopper who is not signed in chooses first and signs in second. The chosen item is added once they have signed in, or after they agree to change the country of their cart.
- A cart page shows the open cart of the user in each store, with current prices and what is wrong with each item, and lets them change quantities, delete items, and change the country.
- The header links to the cart page.
- Signing in from the cart page returns to it.
- An addition to a cart can name the country whose prices the user saw, and is refused when the cart is for another one.
- **BREAKING** A cart answers its `store`, with a name, instead of a `storeId`. Only the end-to-end suite reads it today.

Not in this change:

- Carts without an account. A cart needs a user, and Medusa's guest carts would change who owns one. The shopper signs in when they add their first item.
- The address, the shipping options, and the taxes. The page shows the sum of the items.
- The number of items in the header.

## Capabilities

### New Capabilities

- `cart-page`: Fill, read, and change a cart in the storefront.
- `sign-in-return`: Continue where a shopper was once they have signed in.

### Modified Capabilities

- `cart-http-api`: A cart names its store, and an addition the country it is for.
- `cart-item`: An addition can name the country it is for.

## Impact

- `@pimiento/backend-cart-application`, `@pimiento/backend-cart-grpc`, and `@pimiento/backend-cart-grcp`: one optional field of an addition and one reason.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: the cart answers its store, which the HTTP service asks the store service for.
- `@pimiento/frontend-web`: a `carts` feature, the product page, the header, the sign-in form and action, the sign-out, and `/session-ended`.
- `@pimiento/backend-e2e`: the carts read their store in its new place.
- Needs `add-product-pages`.
