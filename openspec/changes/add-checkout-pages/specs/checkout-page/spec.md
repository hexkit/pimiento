# Spec Delta

## Purpose

Takes a shopper from a cart with items to one that says where it goes and how it is sent.

## ADDED Requirements

### Requirement: Checkout page
The storefront SHALL have a checkout page for each open cart of the signed-in shopper, with the address, the delivery, and a review. It SHALL open the first of them that the cart still needs, and let the shopper change the ones that are done.

#### Scenario: New cart
- **WHEN** a shopper opens the checkout of a cart without a shipping address
- **THEN** the address is open

#### Scenario: Continue on another device
- **WHEN** a shopper sets the address on a phone and opens the checkout on a computer
- **THEN** the delivery is open there, and the address shows what they entered

#### Scenario: Cart of someone else
- **WHEN** a shopper opens the checkout of a cart of another user
- **THEN** the not-found page appears

#### Scenario: Item that cannot be bought
- **WHEN** an item of the cart is no longer sold
- **THEN** the page says so and links to the cart before it asks for anything

### Requirement: Shipping address form
A shopper SHALL enter a shipping address in the country of the cart. When ISO 3166-2 divides the country, the form SHALL ask for a region and offer every one that contains no other. It SHALL link to the cart page to change the country only when the store serves another one, or when its countries cannot be read.

#### Scenario: Spain
- **WHEN** a shopper enters an address in Spain
- **THEN** the regions offered have the provinces, such as Bizkaia, and not the communities that contain several

#### Scenario: Country with many regions
- **WHEN** a shopper opens the regions of the United Kingdom without typing
- **THEN** the list has all of them

#### Scenario: Store with one country
- **WHEN** the store of the cart serves only the United States
- **THEN** the form shows the country, without a link to change it

#### Scenario: Region missing
- **WHEN** a shopper sends an address in Spain without a region
- **THEN** the form asks for it and keeps what they typed

#### Scenario: Postal code missing
- **WHEN** a shopper sends an address without a postal code, and has not said that it has none
- **THEN** the form asks for it and keeps what they typed

#### Scenario: Address without a postal code
- **WHEN** a shopper says that the address has no postal code
- **THEN** the cart has the address, without one

#### Scenario: Country without regions
- **WHEN** ISO 3166-2 does not divide the country of the cart
- **THEN** the form has no field for a region

### Requirement: Billing address form
The billing address SHALL be the shipping address unless the shopper enters another one, in any country.

#### Scenario: Another billing address
- **WHEN** a shopper ships to Spain and enters a billing address in France
- **THEN** the cart has both

#### Scenario: Back to one address
- **WHEN** the shopper then says that both are the same
- **THEN** the cart has no billing address of its own

### Requirement: Suggested address
The form of a cart without a shipping address SHALL start with the one of the newest cart of the same user that has one in the same country, among their last 10. It SHALL NOT be stored until the shopper sends it.

#### Scenario: Second purchase
- **WHEN** a shopper who sent a cart to Bilbao opens the checkout of another one for Spain
- **THEN** the form has that address, and the cart has none yet

#### Scenario: Another country
- **WHEN** their only address is in Portugal and the cart is for Spain
- **THEN** the form is empty

#### Scenario: Address saved elsewhere meanwhile
- **WHEN** a shopper fills in an empty form, saves an address for another cart in a second tab, and then sends the form and it fails
- **THEN** the form has only what they typed

### Requirement: Choose the delivery
The page SHALL group the items that are sent together, and the shopper SHALL choose a shipping option for each group, among those that reach the address, with their prices.

#### Scenario: Two groups
- **WHEN** a cart has a book and a chair with different shipping profiles
- **THEN** the page has a choice for each, and says that they are sent apart

#### Scenario: Nothing reaches the address
- **WHEN** no shipping option can send the chair to the address
- **THEN** the page says that the store does not send it there, and links to the address and to the cart

#### Scenario: Address changed afterwards
- **WHEN** a shopper changes the address to one that the chosen option does not reach
- **THEN** the delivery is open again and says that the choice no longer fits

### Requirement: Review
The review SHALL show the items, the addresses, the chosen shipping options, and the subtotals as the cart answers them, and say what is left to fix.

#### Scenario: Nothing left
- **WHEN** a cart has items, an address, and a shipping method for each group
- **THEN** the review shows its sum and nothing to fix

#### Scenario: Price changed
- **WHEN** a store changes a price and the shopper reloads the review
- **THEN** it shows the new price and the new sum
