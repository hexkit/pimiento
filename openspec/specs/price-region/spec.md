# price-region Specification

## Purpose

Gives each group of countries of a store the currency it is priced in, so that a caller can find the currency of a country.

## Requirements

### Requirement: Find the price region of a country
The system SHALL answer the countries of price regions that meet every filter, by price region, by store, and by country code. A store has a country in at most one price region, so a store and a country answer one or none.

#### Scenario: Country of a store
- **WHEN** a store has a price region with Spain and Portugal, and a caller finds the country `ES` of that store
- **THEN** the answer has one entry, with that price region

#### Scenario: Same country in another store
- **WHEN** two stores have a price region with Spain and a caller finds the country `ES` of one of them
- **THEN** the answer has only the entry of that store

#### Scenario: Country in no price region
- **WHEN** no price region of the store has the country
- **THEN** the answer is empty and is not a failure
