# cart-item Specification

## Purpose

Holds the product variants a user wants to buy and how many of each, always with their current prices.

## Requirements

### Requirement: Add items to a cart
The system SHALL add to a cart every product variant a caller submits, with its quantity, or none of them. Each SHALL be a variant of a published product of the store of the cart, with a price in the currency of the cart and a shipping profile. One addition takes 1 to 100 entries, and SHALL add up those with the same variant.

#### Scenario: Add a product variant
- **WHEN** a caller adds 2 units of a priced variant of a published product
- **THEN** the cart has an item with that variant and the quantity 2

#### Scenario: Variant of another store
- **WHEN** a caller adds a variant that does not exist or belongs to another store
- **THEN** the caller receives a product-variant-not-found failure

#### Scenario: Product not published
- **WHEN** a caller adds a variant of a draft
- **THEN** the caller receives a product-variant-not-found failure

#### Scenario: No price in the currency
- **WHEN** a caller adds a variant without a price in the currency of the cart
- **THEN** the caller receives a product-variant-not-priced failure

#### Scenario: Nothing can send it
- **WHEN** a caller adds a variant whose product has no shipping profile
- **THEN** the caller receives a product-variant-not-shippable failure

#### Scenario: Country no longer served
- **WHEN** a caller adds a variant to a cart whose country the store no longer serves
- **THEN** the caller receives a country-not-served failure

#### Scenario: Same variant twice in one addition
- **WHEN** a caller adds 2 and 3 units of the same variant in one addition
- **THEN** the cart has one item for it with the quantity 5

#### Scenario: Nothing to add
- **WHEN** a caller sends an addition without entries
- **THEN** the caller receives an invalid-cart failure

### Requirement: One item for each product variant
A cart SHALL have at most one item for each product variant. Adding a variant the cart already has SHALL add to its quantity.

#### Scenario: Add it again
- **WHEN** a cart has 2 units of a variant and a caller adds 3 more
- **THEN** the cart has one item for it with the quantity 5

#### Scenario: Two additions at once
- **WHEN** two requests each add 1 unit of the same variant to an empty cart at the same time
- **THEN** the cart has one item for it with the quantity 2

### Requirement: Item limits
A cart SHALL have at most 100 items, and each a quantity from 1 to 999.

#### Scenario: Too many units
- **WHEN** a cart has 998 units of a variant and a caller adds 2 more
- **THEN** the caller receives a cart-limit-reached failure
- **AND** the quantity stays at 998

#### Scenario: Quantity of zero
- **WHEN** a caller adds an item, or updates one, with the quantity 0
- **THEN** the caller receives an invalid-cart failure

### Requirement: Change and delete items
The system SHALL replace the quantity of an item of a cart, and SHALL delete an item from it.

#### Scenario: Replace the quantity
- **WHEN** a caller sets the quantity of an item to 4, twice
- **THEN** the quantity is 4

#### Scenario: Delete one that is gone
- **WHEN** a cart has an item whose product variant no longer exists and a caller deletes it
- **THEN** the cart no longer has the item

#### Scenario: Item of another cart
- **WHEN** a caller changes or deletes an item through a cart that does not have it
- **THEN** the caller receives a cart-item-not-found failure

### Requirement: Current price of an item
An item of an open cart whose product is published SHALL answer the current lowest price of its product variant in the currency of the cart, and its subtotal, which is that price multiplied by its quantity.

#### Scenario: Price changed
- **WHEN** a store changes the price of a variant from 10.00 to 12.00 after it was added
- **THEN** the next read of the cart answers 12.00

#### Scenario: Several prices in the currency
- **WHEN** a variant has the prices 12.00 and 9.00 in the currency of the cart
- **THEN** the item answers 9.00

### Requirement: What an item shows
An item SHALL answer its product, its product variant, the title of both, and a thumbnail: the one of the product variant, or else of the product, or else the first image of the product, or none. They SHALL be the current ones while the product is published. It SHALL also answer the shipping profile of its product, or none when the product has none, is not published, or is gone.

#### Scenario: Items sent apart
- **WHEN** a cart has a book and a chair with different shipping profiles, and a shipping method for the profile of the book
- **THEN** each item answers its shipping profile
- **AND** only the chair has a shipping-method-missing issue

#### Scenario: Title changed
- **WHEN** a store changes the title of a published product that is in an open cart
- **THEN** the next read of the cart answers the new title

### Requirement: Issues of an item
An item of an open cart SHALL stay in it and answer an issue when its product variant no longer exists, its product is not published, it has no price in the currency, its product has no shipping profile, or the cart has no shipping method for that profile. An item whose product variant is gone or whose product is not published SHALL answer the product, titles, and thumbnail it had when it was added, and no price.

#### Scenario: Deleted product variant
- **WHEN** a store deletes a product variant that is in an open cart
- **THEN** the item stays, with the titles it had when it was added, no price, and a product-variant-not-found issue

#### Scenario: Published again
- **WHEN** a product goes back to draft and is then published again
- **THEN** its items have an issue while it is a draft, and none after

#### Scenario: Draft changed
- **WHEN** a store takes a product back to draft, and then changes its title and the price of a variant that is in an open cart
- **THEN** the item answers the title it had when it was added, no price, and a product-not-published issue
