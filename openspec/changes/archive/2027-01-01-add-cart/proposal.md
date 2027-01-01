# Proposal

## Why

Stores can publish and price products, and shoppers can find them, but a shopper has nowhere to collect what they want to buy. A cart is the first step towards an order. It ties together what already exists: product variants, prices by country, and shipping options.

## What Changes

- A new application, `@pimiento/backend-cart-application`, owns carts. A cart belongs to one store and one user, and holds line items, a shipping and a billing address, and shipping methods.
- A signed-in user creates a cart in a store for a country, and reads and changes only their own carts. A user has at most one cart that is not completed in each store.
- The currency of a cart comes from its country, through the price regions of the store, and follows them while the cart is open.
- A line item names a product variant, never a product. Its price is read from the price service every time, so an open cart never shows an old one.
- A shopper lists the shipping options that fit their cart and chooses one for each shipping profile of its items.
- An open cart says what is wrong with it, such as a product variant that no longer exists. A cart with anything wrong cannot be completed.
- Completing a cart needs the amount the user agreed to, and fixes its currency, prices, and product details. Only an internal call can do it. No HTTP operation does, so users cannot complete carts yet.
- The price service finds the price region of a store that has a country.
- A service zone matches a city ignoring case and the spaces around it, and a postal code ignoring case, spaces, and hyphens, and a geo zone of a region covers the provinces inside it.

Not in this change:

- Taxes. The amounts of a cart are the prices as the store wrote them. [The design](design.md#what-taxes-still-need) lists what a tax calculation still needs.
- Credit lines, promotions and their adjustments, and gift cards.
- Payments, orders, and stock.
- Carts without an account, and carts that a store manager reads.
- The storefront. No page shows a product to a shopper yet. Before one can add anything to a cart, two public reads have to exist: the variants of a published product, and the countries a store serves with their currencies, which only its managers can read today.

## Capabilities

### New Capabilities

- `cart`: Give each user one open cart in each store, with a country, a currency, and addresses.
- `cart-item`: Hold the product variants a user wants to buy, with their current prices.
- `cart-shipping-method`: Choose how the items of a cart are sent.
- `cart-completion`: Close a cart once nothing is wrong with it, and fix its prices.
- `cart-entity-ref`: Keep the references of the cart application to stores and users.
- `cart-http-api`: Let users manage their own carts over the public HTTP API.
- `price-region`: Find the price region of a store that has a country.

### Modified Capabilities

- `service-zone`: Match what a shopper types, and the provinces of a region.

Price regions shipped without a spec, so `price-region` starts with the behavior this change adds.

## Impact

- New packages: `@pimiento/backend-cart-application`, `@pimiento/backend-cart-grpc`, `@pimiento/backend-cart-grcp`, and `@pimiento/backend-cart-amqp`, with a `pimiento_cart` database.
- `@pimiento/backend-price-application`, `@pimiento/backend-price-currency-grpc`, and `@pimiento/backend-price-grcp`: two additive filters.
- `@pimiento/backend-fulfillment-application`: how service zones match a location, and migrations that remove the spaces around stored cities and postal codes, make PostgreSQL generate the form that postal codes are compared in, and refuse cities with spaces around them.
- `@pimiento/backend-iso-3166`: the subdivisions that contain a subdivision.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: nine operations, a `carts` feature, and `PIMIENTO_HTTP_CART_GRPC_ADDRESS`.
- Broker definitions: two queues with their dead letter queues, on exchanges that already exist.
- `@pimiento/backend-e2e`: features for carts.
- `add-stock-locations` is independent. Either change can go first, and calculating taxes needs both.
