# cart-completion Specification

## Purpose

Closes a cart once nothing is wrong with it, and fixes its prices, so that what was agreed can never change afterwards.

## Requirements

### Requirement: Complete a cart
The system SHALL complete an open cart that has no issue, and record when. It SHALL refuse a cart with any issue and leave it open.

#### Scenario: Nothing wrong
- **WHEN** a cart has an item that can be bought, a shipping address, and a shipping method for its shipping profile, and a caller completes it
- **THEN** the cart is completed

#### Scenario: Already completed
- **WHEN** a caller completes a cart that is completed
- **THEN** the caller receives a cart-already-completed failure

### Requirement: Caller of a completion
Only a process inside the system SHALL complete a cart. It SHALL authenticate the user, name that user and the cart, and have the agreement of the user to the amount before it calls.

#### Scenario: Cart of another user
- **WHEN** a caller completes a cart and names a user who does not own it
- **THEN** the caller receives a cart-not-found failure
- **AND** the cart stays open

### Requirement: No completion without every product variant
A cart SHALL NOT be completed while the product variant of any of its items does not exist, or while the system cannot find out.

#### Scenario: Deleted product variant
- **WHEN** a cart has two items, the store deletes the product variant of one, and a caller completes the cart
- **THEN** the caller receives a cart-not-completable failure
- **AND** the cart stays open with both items

#### Scenario: Item deleted afterwards
- **WHEN** the user deletes that item and nothing else is wrong
- **THEN** the cart can be completed

#### Scenario: Product service down
- **WHEN** a caller completes a cart and the product service cannot be reached
- **THEN** the caller receives an unavailable failure
- **AND** the cart stays open

### Requirement: Completion at the amount the user saw
A caller SHALL name the amount and the currency the user agreed to. The system SHALL refuse the completion when the sum of the cart is another one, lower ones too, and leave the cart open.

#### Scenario: Price raised meanwhile
- **WHEN** a user sees a sum of 25.95 `eur`, the store raises a price, and a caller completes the cart with 25.95 `eur`
- **THEN** the caller receives a cart-amount-changed failure
- **AND** the cart stays open

#### Scenario: Another currency
- **WHEN** the sum was 25.95 `eur` and is now 25.95 `usd`, and a caller completes the cart with 25.95 `eur`
- **THEN** the caller receives a cart-amount-changed failure

#### Scenario: Same amount with other decimals
- **WHEN** the sum is 10.50 and a caller completes the cart with 10.5 in its currency
- **THEN** the cart is completed

### Requirement: Issues of a cart
An open cart SHALL answer an issue when its store no longer serves its country, when it has no items, when it has items and no shipping address, or when a subtotal is too large to answer. The issues of its items and shipping methods SHALL stop its completion too.

#### Scenario: Empty cart
- **WHEN** a caller completes a cart without items
- **THEN** the caller receives a cart-not-completable failure

#### Scenario: One shipping method missing
- **WHEN** a cart has items of two shipping profiles and a shipping method for one of them
- **THEN** each item of the other profile answers a shipping-method-missing issue, and the cart cannot be completed

### Requirement: Prices fixed on completion
A completed cart SHALL keep the currency, prices, amounts, products, titles, thumbnails, stock codes, shipping profiles, and names it had when it was completed.

#### Scenario: Price changed later
- **WHEN** a cart is completed with an item at 10.00 and the store then changes the price to 12.00
- **THEN** the completed cart still answers 10.00

#### Scenario: Product variant deleted later
- **WHEN** a store deletes a product variant that is in a completed cart
- **THEN** the item keeps its product, titles, thumbnail, stock code, shipping profile, and price, and has no issue

### Requirement: No completion of a cart that changed meanwhile
The system SHALL refuse to complete a cart that changed after the completion read it.

#### Scenario: Item added meanwhile
- **WHEN** an item is added to a cart while a caller completes it
- **THEN** either the cart is completed without the item and the addition is refused, or the completion receives a cart-changed failure
