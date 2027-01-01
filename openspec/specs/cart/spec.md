# cart Specification

## Purpose

Gives each user one open cart in each store, priced in the currency of their country, where they collect what they want to buy.

## Requirements

### Requirement: Create a cart
The system SHALL store a cart for one store, one user, and one country, with a new identifier and nothing in it.

#### Scenario: Create a cart
- **WHEN** a caller creates a cart for a user in a store that serves Spain, with the country `ES`
- **THEN** the system stores it and answers it without items, addresses, or shipping methods

#### Scenario: Another service fails
- **WHEN** a caller creates a cart and a service that its answer needs is unavailable
- **THEN** the caller receives an unavailable failure
- **AND** nothing is stored

#### Scenario: Unknown store
- **WHEN** a caller creates a cart in a store that does not exist
- **THEN** the caller receives a store-not-found failure

#### Scenario: Unknown user
- **WHEN** a caller creates a cart for a user that does not exist
- **THEN** the caller receives a user-not-found failure

### Requirement: One open cart for each store and user
A user SHALL have at most one cart that is not completed in each store, whatever number of requests and instances create carts at once.

#### Scenario: A second open cart
- **WHEN** a user has an open cart in a store and a caller creates another one for them there
- **THEN** the caller receives a cart-already-open failure
- **AND** the open cart does not change

#### Scenario: Two creations at once
- **WHEN** two requests create a cart for the same user and store at the same time
- **THEN** one is stored and the other receives a cart-already-open failure

#### Scenario: Another store
- **WHEN** a user has an open cart in a store and a caller creates one for them in another store
- **THEN** the system stores it

#### Scenario: After a completion
- **WHEN** every cart of a user in a store is completed and a caller creates one for them there
- **THEN** the system stores it

### Requirement: Currency of the country
The currency of an open cart SHALL be the current one of the price region of its store that has its country. Creating a cart for a country in no price region of the store, or changing its country to one, SHALL be refused. A cart whose country is no longer in any SHALL stay open without a currency and answer an issue.

#### Scenario: Country in a price region
- **WHEN** a store has a price region in `eur` with Spain and Portugal, and a caller creates a cart for `PT`
- **THEN** the currency of the cart is `eur`

#### Scenario: Country in no price region
- **WHEN** a caller creates a cart, or changes its country, to one that no price region of the store has
- **THEN** the caller receives a country-not-served failure
- **AND** nothing is stored

#### Scenario: Change the country
- **WHEN** a cart in `eur` changes to a country whose price region is in `gbp`
- **THEN** the currency of the cart is `gbp`
- **AND** its items and shipping methods stay, with their prices in `gbp`

#### Scenario: Price region changed later
- **WHEN** a store gives a price region another currency
- **THEN** the next read of an open cart in that region answers the new currency, with its prices in it
- **AND** a completed cart keeps the old one

#### Scenario: Country no longer served
- **WHEN** a store removes the country of an open cart from its price regions
- **THEN** the cart has no currency, prices, or subtotals, and a country-not-served issue
- **AND** the user can change its country to one the store serves

### Requirement: Cart addresses
A cart SHALL have at most one shipping address and one billing address, each of which a caller sets, replaces, or clears. A cart without a billing address is billed to its shipping address.

#### Scenario: Set both
- **WHEN** a caller sets a valid shipping address and a valid billing address
- **THEN** the cart has both

#### Scenario: No billing address
- **WHEN** a cart has a shipping address and no billing address
- **THEN** it answers no billing address and has no issue for it

### Requirement: Fields of an address
An address SHALL have a first name, a last name, a first address line, a city, and an assigned ISO 3166-1 alpha-2 country code. The second line, company, postal code, and phone are optional. The names, the company, and the city have at most 128 characters, each address line 255, the phone 32, and the postal code 16. None that is set is blank.

#### Scenario: Invalid address
- **WHEN** a caller sets an address without a city, or with a first name of 129 characters
- **THEN** the caller receives an invalid-cart failure
- **AND** the cart does not change

### Requirement: Province of an address
An address SHALL have a province code when ISO 3166-2 divides its country, and the code SHALL be one of the subdivisions of that country, without the country prefix.

#### Scenario: Province missing
- **WHEN** a caller sets an address in Spain without a province code, or with a province of another country
- **THEN** the caller receives an invalid-cart failure

#### Scenario: Country without provinces
- **WHEN** a caller sets an address without a province code in a country that ISO 3166-2 does not divide
- **THEN** the cart has the address

### Requirement: Shipping address in the country of the cart
The country of the shipping address SHALL be the country of the cart. The billing address MAY be in any country.

#### Scenario: Another country
- **WHEN** a caller sets a shipping address in France on a cart for Spain
- **THEN** the caller receives a cart-country-mismatch failure
- **AND** the cart does not change

#### Scenario: Both at once
- **WHEN** a caller changes the country to France and sets a shipping address in France in one update
- **THEN** the cart has both

#### Scenario: Two updates at once
- **WHEN** one update changes the country and another sets a shipping address in the old one at the same time
- **THEN** one of them is refused
- **AND** the shipping address is in the country of the cart

### Requirement: Find carts
The system SHALL answer the carts that meet every filter, by identifier, store, user, and whether they are completed, newest first and then by identifier, by page of at most 10. Each answer SHALL carry its items, addresses, shipping methods, subtotals, and issues.

#### Scenario: Open cart of a user in a store
- **WHEN** a caller finds the carts of a user in a store that are not completed
- **THEN** the answer has their open cart, or is empty

#### Scenario: No page named
- **WHEN** a caller finds carts without naming a page and 12 match
- **THEN** the answer has the 10 newest

#### Scenario: Page too large
- **WHEN** a caller finds carts with a page size of 11
- **THEN** the caller receives an invalid-cart-query failure

#### Scenario: A service is down
- **WHEN** a caller finds an open cart with items and the product, price, or fulfillment service cannot be reached
- **THEN** the caller receives an unavailable failure and never a cart with old or missing prices

#### Scenario: Completed cart while a service is down
- **WHEN** a caller finds a completed cart and the product service cannot be reached
- **THEN** the answer has the cart as it was completed

### Requirement: Rounded amounts
The subtotal of each item and the amount of each shipping method SHALL be rounded to the decimals of the currency of the cart, with halves up. The subtotals of the cart SHALL add the rounded amounts.

#### Scenario: Price with more decimals than the currency
- **WHEN** a cart in `eur` has 3 units at 1.459
- **THEN** the item answers the unit price 1.459 and the subtotal 4.38

#### Scenario: Half of a cent
- **WHEN** a cart in `eur` has 1 unit at 10.505
- **THEN** the subtotal of the item is 10.51

### Requirement: Subtotals
A cart SHALL answer the subtotal of its items, the subtotal of its shipping methods, and their sum, in its currency, without calculating taxes. Without items or shipping methods, their subtotal is zero. A subtotal SHALL NOT be answered while an amount in it is unknown, or when it is too large to answer.

#### Scenario: Items and shipping
- **WHEN** a cart has 2 units at 10.50 and a shipping method at 4.95
- **THEN** its subtotals are 21.00 for the items, 4.95 for the shipping methods, and 25.95 for both

#### Scenario: An item without a price
- **WHEN** one of the items of a cart has no price in its currency
- **THEN** the cart has no items subtotal and no sum

### Requirement: Changes only by the user of the cart
Every change SHALL name the cart and its user, and SHALL be refused when the cart belongs to someone else or is completed.

#### Scenario: Another user
- **WHEN** a caller changes a cart and names a user who does not own it
- **THEN** the caller receives a cart-not-found failure
- **AND** the cart does not change

#### Scenario: Completed cart
- **WHEN** a caller changes the country, an address, an item, or a shipping method of a completed cart
- **THEN** the caller receives a cart-already-completed failure
- **AND** the cart does not change

### Requirement: No late writes
A change to a cart SHALL be stored before its deadline, which ends before the caller stops waiting, or not at all.

#### Scenario: Locked cart
- **WHEN** an item is added to a cart that another change locks until after the deadline
- **THEN** the caller receives an unavailable failure
- **AND** the item is not stored afterwards
