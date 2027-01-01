# Spec Delta

## Purpose

Answers the products of a store, and their variants, as a shopper may see them: only what is published, at current prices.

## ADDED Requirements

### Requirement: Find published products
The system SHALL answer the products that meet every filter, by identifier and by store, and that are published, ordered by title and then by identifier. A product that is not published SHALL NOT be in any answer.

#### Scenario: Published product
- **WHEN** a caller finds a published product by its identifier and its store
- **THEN** the answer has it, with its title, subtitle, description, thumbnail, and images

#### Scenario: Draft
- **WHEN** a store takes a product back to draft and a caller finds it
- **THEN** the answer is empty and is not a failure

#### Scenario: Another store
- **WHEN** a caller finds a product and names a store that does not own it
- **THEN** the answer is empty

### Requirement: Options of a published product
A published product SHALL answer its options in order, each with its title and the title of every value the product offers. It SHALL NOT answer the values of an option that the product does not offer.

#### Scenario: Shared option
- **WHEN** the option Size of a store has the values S, M, and L, and a product offers S and M
- **THEN** the product answers Size with S and M

### Requirement: Whether a published product can be sent
A published product SHALL answer whether it has a shipping profile, and SHALL NOT answer which one.

#### Scenario: No shipping profile
- **WHEN** a published product has no shipping profile
- **THEN** it answers that it cannot be sent

### Requirement: Find the variants of published products
The system SHALL answer the variants that meet every filter, by identifier, by product, and by store, and whose product is published, in the order of the store. Each SHALL answer its title, its option values, its images, its thumbnail, and its current lowest price in each currency.

#### Scenario: Several prices in one currency
- **WHEN** a variant has the prices 12.00 and 9.00 in `eur`
- **THEN** it answers 9.00 in `eur`

#### Scenario: Variant of a draft
- **WHEN** a caller finds a variant whose product is not published
- **THEN** the answer is empty

#### Scenario: Page of a store with drafts
- **WHEN** a store has 10 variants of drafts and 10 of published products, and a caller finds its first 10 variants
- **THEN** the answer has the 10 of the published products

#### Scenario: No price
- **WHEN** a variant has no price
- **THEN** it is in the answer, without prices

#### Scenario: Price service down
- **WHEN** a caller finds variants and the price service cannot be reached
- **THEN** the caller receives an unavailable failure and never a variant with missing prices
