# Spec Delta

## Purpose

Says which taxes a cart has and how much they are, so that the total is what the user pays.

## ADDED Requirements

### Requirement: Taxes of a cart
An open cart without any other issue SHALL answer its taxes, calculated when it is read, with the name, the rate or the kind of exemption, the taxable amount, and the amount of each, and whether its prices include it. Any other open cart SHALL answer no taxes.

#### Scenario: Prices with taxes
- **WHEN** the prices of a price region include taxes, and a cart there has an item at 12.10 taxed at 21%
- **THEN** the cart answers a tax of 2.10 on 10.00, included in the prices

#### Scenario: Prices without taxes
- **WHEN** the prices of a price region do not include taxes, and a cart there has an item at 10.00 taxed at 21%
- **THEN** the cart answers a tax of 2.10 on 10.00, added to the prices

#### Scenario: Two rates
- **WHEN** a cart has a book taxed at 4% and a chair taxed at 21%
- **THEN** the cart answers one entry for each rate

#### Scenario: No address yet
- **WHEN** a cart has no shipping address
- **THEN** it answers no taxes

#### Scenario: Store without taxes
- **WHEN** a store has defined no taxes
- **THEN** its carts answer an empty list of taxes, and a total

### Requirement: Places that decide the taxes
The taxes SHALL be calculated for each shipping method from the address of the stock location it leaves from to the shipping address, with the billing address, or else the shipping address, as the one of the buyer.

#### Scenario: Two stock locations
- **WHEN** a cart has two shipping methods that leave from Spain and from Germany
- **THEN** the items of each are taxed with its own origin

#### Scenario: Stock location with an unknown address
- **WHEN** a store has the stock location `Unknown location`, with the country code `ZZ`, and none of its tax rules looks at the origin
- **THEN** its carts answer their taxes and a total

#### Scenario: Address changed
- **WHEN** a user changes the shipping address to a province with another tax
- **THEN** the next read of the cart answers the tax of that province

#### Scenario: Region with taxes of its own
- **WHEN** a store charges a tax in Spain without the Canary Islands, and a user ships to Santa Cruz de Tenerife
- **THEN** the cart does not have that tax

### Requirement: Buyers without a proof
The taxes SHALL be those of a consumer who meets no tax requirement.

#### Scenario: Reduced rate that needs a proof
- **WHEN** a tax rule gives 4% to buyers who meet a requirement and another one 21% to everyone else
- **THEN** the cart answers 21%

### Requirement: Address that does not decide the taxes
A cart whose taxes depend on a field that its shipping or its billing address lacks SHALL answer an address-incomplete issue, no taxes, and no total.

#### Scenario: Postal code missing
- **WHEN** a store charges a tax by postal code in the United States, and a user ships there without a postal code
- **THEN** the cart answers the issue

#### Scenario: Postal code not needed
- **WHEN** a store charges a tax in all of Ireland, and a user ships there without a postal code
- **THEN** the cart answers its taxes and its total

#### Scenario: Corrected
- **WHEN** a cart has the issue and its user adds the postal code
- **THEN** the next read of the cart answers its taxes and its total

### Requirement: Taxes that cannot be calculated
A cart whose taxes cannot be calculated for any other reason SHALL answer a taxes-unknown issue, no taxes, and no total.

#### Scenario: Rule about the seller
- **WHEN** the taxes of a store depend on where the seller is established
- **THEN** the cart answers the issue, and its user can still change it

#### Scenario: Rule about an unknown origin
- **WHEN** the taxes of a store depend on where a delivery leaves from, and its stock location has the country code `ZZ`
- **THEN** the cart answers the issue

#### Scenario: Tax service down
- **WHEN** the tax service cannot be reached
- **THEN** the caller receives an unavailable failure, and never a cart without the taxes it has
