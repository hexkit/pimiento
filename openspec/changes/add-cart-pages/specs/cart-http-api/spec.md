# Spec Delta

## ADDED Requirements

### Requirement: Store of a cart over HTTP
A cart SHALL answer its store with its identifier and its current name, or `null` as the name once the store is deleted. A creation in a store that does not exist SHALL be refused before anything is stored.

#### Scenario: Name of the store
- **WHEN** a user lists their carts in two stores
- **THEN** each cart has the identifier and the name of its store

#### Scenario: Unknown store
- **WHEN** a user creates a cart in a store that does not exist
- **THEN** the response status is 404 with the code `store-not-found`
- **AND** nothing is stored

#### Scenario: Store deleted meanwhile
- **WHEN** a store was deleted and its carts are not deleted yet
- **THEN** the list still has them, with `null` as the name of their store

#### Scenario: Another page
- **WHEN** a user has 11 open carts, the store of one of the first 10 was deleted a moment ago, and they list the first page of 10
- **THEN** the page has 10 carts, and the next one has the last

### Requirement: Country of an addition over HTTP
`POST /v1/carts/{cartId}/items` SHALL take an optional `countryCode`, the country whose prices the user saw.

#### Scenario: Another country
- **WHEN** a user adds an item with the `countryCode` `ES` to a cart that is for Portugal
- **THEN** the response status is 409 with the code `cart-country-changed`
- **AND** the cart does not have the item

#### Scenario: No country
- **WHEN** a user adds an item without a `countryCode`
- **THEN** the response status is 204, whatever the country of the cart
