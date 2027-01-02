# Spec Delta

## MODIFIED Requirements

### Requirement: Completion at the amount the user saw
A caller SHALL name the amount and the currency the user agreed to. The system SHALL refuse the completion when the total of the cart, taxes included, is another one, lower ones too, and leave the cart open.

#### Scenario: Price raised meanwhile
- **WHEN** a user sees a total of 25.95 `eur`, the store raises a price, and a caller completes the cart with 25.95 `eur`
- **THEN** the caller receives a cart-amount-changed failure
- **AND** the cart stays open

#### Scenario: Tax raised meanwhile
- **WHEN** a user sees a total of 133.10 `eur`, the store changes a rate of a tax that its prices do not include, and a caller completes the cart with 133.10 `eur`
- **THEN** the caller receives a cart-amount-changed failure

#### Scenario: Another currency
- **WHEN** the total was 25.95 `eur` and is now 25.95 `usd`, and a caller completes the cart with 25.95 `eur`
- **THEN** the caller receives a cart-amount-changed failure

#### Scenario: Same amount with other decimals
- **WHEN** the total is 10.50 and a caller completes the cart with 10.5 in its currency
- **THEN** the cart is completed

## ADDED Requirements

### Requirement: No completion without the taxes
A cart SHALL NOT be completed while its taxes cannot be calculated, or while the system cannot find out.

#### Scenario: Taxes unknown
- **WHEN** a cart has a taxes-unknown or an address-incomplete issue and a caller completes it
- **THEN** the caller receives a cart-not-completable failure

#### Scenario: Tax service down
- **WHEN** a caller completes a cart and the tax service cannot be reached
- **THEN** the caller receives an unavailable failure
- **AND** the cart stays open

### Requirement: Taxes fixed on completion
A completed cart SHALL keep its total, the taxes of each item, of each shipping method, and of the cart as a whole, the date they were calculated for, and the address each delivery leaves from.

#### Scenario: Tax deleted later
- **WHEN** a store deletes a tax that a completed cart has
- **THEN** the cart still answers its name, its rate, and its amount

#### Scenario: Stock location moved later
- **WHEN** a store changes the address of the stock location of a completed cart
- **THEN** the cart still answers the address it left from
