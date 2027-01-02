# Spec Delta

## Purpose

Lets a shopper look at a product in the storefront, choose one of its variants, and see what it costs in their country.

## ADDED Requirements

### Requirement: Product page
The storefront SHALL have a page for each published product of a store, for anyone, with its title, images, description, the name of its store, and options. Each search result SHALL link to it.

#### Scenario: From a search
- **WHEN** a shopper opens a search result
- **THEN** the page of that product appears

#### Scenario: Name of the store
- **WHEN** a shopper who is not signed in opens the page of a product
- **THEN** the page has the name of its store

#### Scenario: Not published
- **WHEN** a shopper opens the page of a product that is a draft or does not exist
- **THEN** the not-found page appears

### Requirement: Choose a variant
A shopper SHALL choose a value of each option, and the page SHALL show the variant that has them. A value that no variant has together with the other chosen ones SHALL stay visible and be marked as unavailable. The address of the page SHALL name the chosen variant.

#### Scenario: Complete choice
- **WHEN** a shopper chooses the size M and the color Red, and a variant has both
- **THEN** the page shows the title, the images, and the price of that variant

#### Scenario: No such variant
- **WHEN** a shopper chooses the color Red and no red variant has the size L
- **THEN** the size L is marked as unavailable

#### Scenario: Shared link
- **WHEN** a shopper opens the address that another one copied after choosing a variant
- **THEN** the page opens with the same variant chosen

### Requirement: Price in the country of the shopper
The page SHALL show the price of the chosen variant in the currency of the country of the shopper, and the lowest price of the product before a choice. It SHALL NOT show a price in the currency of another country.

#### Scenario: Country served
- **WHEN** a shopper chose Portugal and the store serves it in `eur`
- **THEN** the page shows the prices in `eur`

#### Scenario: Price changed since the page was opened
- **WHEN** a shopper chose a variant, the store changes its price, and the shopper chooses another country
- **THEN** the page shows the new price of the variant

#### Scenario: No price in the currency
- **WHEN** a variant has no price in the currency of the country
- **THEN** the page says that it is not sold there

#### Scenario: Product that cannot be sent
- **WHEN** a product has no shipping profile
- **THEN** the page says that it cannot be ordered

### Requirement: Country of the shopper
The storefront SHALL remember the country a shopper chooses, without an account, and use it on every product page whose store serves it. When there is none, it SHALL use the only country of the store, or else ask.

#### Scenario: First visit
- **WHEN** a shopper without a country opens a product of a store that serves several
- **THEN** the page shows no price and asks for the country

#### Scenario: Country not served
- **WHEN** a shopper chose France and opens a product of a store that does not serve it
- **THEN** the page says so and offers the countries that the store serves
