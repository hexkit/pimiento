# Proposal

## Why

Shoppers can find a product but cannot look at it. Search answers a title, a thumbnail, and a lowest price, and only store managers can read the variants of a product. A cart needs a product variant and a country the store serves, and a shopper can learn neither. Until they can, no page can offer a cart.

## What Changes

- Anyone reads the published products of a store with their images and options, and the variants of one with their current prices.
- Anyone reads the countries a store serves, with the currency of each.
- The storefront gets a product page: images, description, options to choose from, and the price in the currency of the country of the shopper.
- The storefront remembers the country a shopper chose, without an account.
- Each search result links to its product page.

Not in this change:

- Adding to a cart. The page shows what can be bought, and `add-cart-pages` adds the button.
- Stock, reviews, related products, and variants in search results.
- Searching by country. Search keeps its currency filter.

## Capabilities

### New Capabilities

- `published-product`: Read a product and its variants as a shopper may see them.
- `published-product-http-api`: Read them through the public HTTP API, without signing in.
- `store-country-http-api`: Read the countries a store serves, without signing in.
- `product-page`: Look at a product in the storefront and choose one of its variants.

### Modified Capabilities

None.

## Impact

- `@pimiento/backend-product-application`, `@pimiento/backend-product-grpc`, and `@pimiento/backend-product-grcp`: two read services, with no new table.
- `@pimiento/backend-price-application`, `@pimiento/backend-price-currency-grpc`, and `@pimiento/backend-price-grcp`: a pagination for the countries of price regions.
- `@pimiento/backend-http` and `@pimiento/backend-http-service`: three public operations.
- `@pimiento/frontend-web`: a `productDetails` feature and a `countries` feature.
- `@pimiento/backend-e2e`: a feature for the three operations.
