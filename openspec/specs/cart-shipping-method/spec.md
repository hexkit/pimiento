# cart-shipping-method Specification

## Purpose

Lets a user choose how the items of their cart are sent, among the shipping options of the store that can really send them.

## Requirements

### Requirement: Shipping options for a cart
The system SHALL answer the shipping options of the store that an open cart can use, ordered by name and then by identifier: those with the shipping profile of one of its items, a service zone that covers its shipping address, and a price in its currency.

#### Scenario: Covered address
- **WHEN** a cart has an item, a shipping address in Madrid, and its store has an option for Spain and one for France, both for the shipping profile of the item
- **THEN** the answer has only the option for Spain, with its lowest price in the currency of the cart

#### Scenario: Shipping profile not in the cart
- **WHEN** a shipping option covers the address but no item has its shipping profile
- **THEN** the answer does not have it

#### Scenario: No shipping address
- **WHEN** a cart has items and no shipping address
- **THEN** the answer is empty and is not a failure

#### Scenario: Only a zone of the city
- **WHEN** the only service zone of the store covers the city of Madrid, and a cart has a shipping address in that city with its province code
- **THEN** the answer has the options of that service zone

#### Scenario: City typed differently
- **WHEN** the only service zone of the store covers the city of Madrid, and the city of the shipping address is `madrid `
- **THEN** the answer has the options of that service zone

#### Scenario: Price above what an answer can carry
- **WHEN** the price of a shipping option, in the decimals of the currency, is above 9007199254740991
- **THEN** the answer does not have that option

#### Scenario: Completed cart
- **WHEN** a caller asks for the shipping options of a completed cart
- **THEN** the answer is empty

### Requirement: Shipping options only for the user of the cart
A caller SHALL name one cart and its user to find shipping options.

#### Scenario: Another user
- **WHEN** a caller names a cart and a user who does not own it
- **THEN** the answer is empty

#### Scenario: No cart or no user
- **WHEN** a caller leaves out the cart or the user
- **THEN** the caller receives an invalid-cart-query failure

### Requirement: Choose a shipping method
The system SHALL add a shipping method to a cart from a shipping option the cart can use.

#### Scenario: Choose an option
- **WHEN** a caller chooses an option that the cart can use
- **THEN** the cart has a shipping method with its name and its price

#### Scenario: Option that does not fit
- **WHEN** a caller chooses an option of the store that does not cover the shipping address
- **THEN** the caller receives a shipping-option-not-available failure

#### Scenario: Option of another store
- **WHEN** a caller chooses an option that does not exist or belongs to another store
- **THEN** the caller receives a shipping-option-not-found failure

#### Scenario: Country no longer served
- **WHEN** a caller chooses an option for a cart whose country the store no longer serves
- **THEN** the caller receives a country-not-served failure

### Requirement: One shipping method for each shipping profile
A cart SHALL have at most one shipping method for each shipping profile. Choosing another option of the same profile SHALL replace the shipping method.

#### Scenario: Replace
- **WHEN** a cart has Standard for a shipping profile and a caller chooses Express for the same one
- **THEN** the cart has only Express for it

#### Scenario: Two profiles
- **WHEN** a cart has items of two shipping profiles and a caller chooses an option for each
- **THEN** the cart has two shipping methods

### Requirement: Delete a shipping method
The system SHALL delete a shipping method from the cart that has it.

#### Scenario: Shipping method of another cart
- **WHEN** a caller deletes a shipping method through a cart that does not have it
- **THEN** the caller receives a cart-shipping-method-not-found failure

### Requirement: Shipping methods that no longer fit
A shipping method of an open cart SHALL stay in it and answer an issue when its shipping option no longer exists, does not cover the shipping address, has no price in the currency, or has a shipping profile that no item has.

#### Scenario: New address
- **WHEN** a user moves the shipping address to a place the service zone does not cover
- **THEN** the shipping method stays with a shipping-address-not-covered issue

#### Scenario: Current price
- **WHEN** a store changes the price of a shipping option that is in an open cart
- **THEN** the next read of the cart answers the new price
