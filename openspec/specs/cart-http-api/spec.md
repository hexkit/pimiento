# cart-http-api Specification

## Purpose

Lets signed-in users create, read, and change their own carts through the public HTTP API.

## Requirements

### Requirement: Own carts only
Every cart operation SHALL need an access token and SHALL act only on the carts of its user. An admin and a store manager have no more access than any other user.

#### Scenario: Anonymous
- **WHEN** a caller without an access token sends any cart operation
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: Cart of another user
- **WHEN** a user changes a cart of another user, or lists its shipping options
- **THEN** the response status is 404 with the code `cart-not-found`

#### Scenario: Read a cart of another user
- **WHEN** a user lists carts with `?ids=` and the identifier of a cart of another user
- **THEN** the page is empty

#### Scenario: A user in the body
- **WHEN** a user creates a cart with a `userId` in the body
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Create a cart over HTTP
`POST /v1/carts` SHALL create a cart for the user of the access token from a `storeId` and a `countryCode`, and answer 201 with the cart.

#### Scenario: Create
- **WHEN** a user sends a store that serves Spain and `ES`
- **THEN** the response status is 201 and the body has the currency of the cart and no items

#### Scenario: Already open
- **WHEN** the user has an open cart in that store
- **THEN** the response status is 409 with the code `cart-already-open`

#### Scenario: Country not served
- **WHEN** no price region of the store has the country
- **THEN** the response status is 409 with the code `country-not-served`

### Requirement: List carts over HTTP
`GET /v1/carts` SHALL answer one page of the carts of the user, newest first, and take `ids`, `storeIds`, `isCompleted`, `page`, and a `pageSize` of at most 10. Each cart SHALL carry its items, addresses, shipping methods, subtotals, and issues, with `null` for each amount that is unknown and for the currency of a country that is no longer served. An item SHALL carry its product, its thumbnail, and its shipping profile, and never a stock code.

#### Scenario: Open cart in a store
- **WHEN** a user lists carts with `?storeIds=<id>&isCompleted=false`
- **THEN** the page has their open cart in that store, or is empty

#### Scenario: Deleted product variant
- **WHEN** a product variant in the cart no longer exists
- **THEN** its item has `null` as its unit price, and an issue that says so

### Requirement: Change a cart over HTTP
The HTTP API SHALL offer the update of the country and the addresses of a cart, the addition, change, and deletion of its items, and the addition and deletion of its shipping methods, each answering 204. In an update, a missing property is unchanged and a `null` address is cleared.

#### Scenario: Add an item
- **WHEN** a user adds a product variant with a quantity
- **THEN** the response status is 204
- **AND** the next list has the item with its price

#### Scenario: Unknown product variant
- **WHEN** a user adds a product variant that the store does not have or does not publish
- **THEN** the response status is 404 with the code `product-variant-not-found`

#### Scenario: Product that nothing can send
- **WHEN** a user adds a product variant whose product has no shipping profile
- **THEN** the response status is 409 with the code `product-variant-not-shippable`

#### Scenario: Address in another country
- **WHEN** a user sets a shipping address outside the country of the cart
- **THEN** the response status is 409 with the code `cart-country-mismatch`

#### Scenario: Shipping option that does not fit
- **WHEN** a user chooses a shipping option that does not cover their address
- **THEN** the response status is 409 with the code `shipping-option-not-available`

### Requirement: List the shipping options of a cart over HTTP
`GET /v1/carts/{cartId}/shipping-options` SHALL answer one page of the shipping options the cart can use, each with its name, its shipping profile, and its price.

#### Scenario: Options for the address
- **WHEN** a user lists the shipping options of a cart with items and a shipping address
- **THEN** the page has only options that can send one of the items to that address

#### Scenario: Nothing can send it
- **WHEN** no shipping option covers the shipping address of a cart of the user
- **THEN** the response status is 200 and the page is empty

### Requirement: No completion over HTTP
The HTTP API SHALL NOT offer any operation that completes a cart.

#### Scenario: A completion date in an update
- **WHEN** a user sends `PATCH /v1/carts/{cartId}` with a `completedAt`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the cart stays open
