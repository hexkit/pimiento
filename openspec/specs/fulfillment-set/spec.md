# fulfillment-set Specification

## Purpose

Groups the service zones a store delivers to from one place, so that every shipping option leads to exactly one stock location.

## Requirements

### Requirement: One stock location for each fulfillment set
Every fulfillment set SHALL name exactly one stock location of its own store. Several fulfillment sets MAY name the same one.

#### Scenario: Create with a stock location
- **WHEN** a caller creates a fulfillment set with a stock location of its store
- **THEN** the system stores it, and its answer names that stock location

#### Scenario: Shared stock location
- **WHEN** a caller creates two fulfillment sets with the same stock location
- **THEN** the system stores both

#### Scenario: Stock location of another store
- **WHEN** a caller creates a fulfillment set with a stock location that is unknown, malformed, or of another store
- **THEN** the caller receives a stock-location-not-found failure
- **AND** the system stores no fulfillment set

#### Scenario: Unknown store
- **WHEN** a caller creates a fulfillment set for a store that does not exist, with any stock location
- **THEN** the caller receives a store-not-found failure

#### Scenario: Stock location deleted meanwhile
- **WHEN** a stock location is deleted while a caller creates a fulfillment set with it
- **THEN** either the deletion or the creation is refused
- **AND** no fulfillment set names a missing stock location

### Requirement: Update a fulfillment set
The system SHALL change the name, the stock location, or both, of a fulfillment set of the store that a caller names. Its service zones and their shipping options SHALL stay as they are.

#### Scenario: Move to another stock location
- **WHEN** a caller gives a fulfillment set another stock location of its store
- **THEN** the fulfillment set names the new one
- **AND** its service zones and shipping options do not change

#### Scenario: Fulfillment set of another store
- **WHEN** a caller updates a fulfillment set through a store that does not own it
- **THEN** the caller receives a fulfillment-set-not-found failure

### Requirement: Find fulfillment sets by stock location
The system SHALL answer the fulfillment sets that name one of the stock locations a caller sends, together with every other filter.

#### Scenario: What stops a deletion
- **WHEN** a caller finds the fulfillment sets of a stock location
- **THEN** the answer has every fulfillment set that names it and no other
