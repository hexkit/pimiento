# stock-location Specification

## Purpose

Names the places a store sends its goods from, each with an address, so that a delivery has an origin.

## Requirements

### Requirement: Create stock locations
The system SHALL store every stock location a caller submits for a store, each with a new identifier, its name, and its address, or none of them.

#### Scenario: Create a stock location
- **WHEN** a caller creates the stock location Madrid warehouse for a store, with an address in Spain
- **THEN** the system stores it and answers it with its identifier

#### Scenario: Unknown store
- **WHEN** a caller creates a stock location for a store that does not exist
- **THEN** the caller receives a store-not-found failure
- **AND** the system stores no stock location

#### Scenario: Repeated name
- **WHEN** a store has the stock location Warehouse and a caller creates another Warehouse for it
- **THEN** the system stores it

### Requirement: Valid name and address
A stock location SHALL have a name of 1 to 128 characters, a first address line, and an assigned ISO 3166-1 alpha-2 country code. The second line, company, city, postal code, and phone are optional.

The company and the city SHALL have at most 128 characters, each address line 255, the phone 32, and the postal code 16. None that is set is blank.

#### Scenario: Only the required fields
- **WHEN** a caller creates a stock location with a name, a first address line, a country, and its province
- **THEN** the system stores it

#### Scenario: Text too long
- **WHEN** a caller creates a stock location with a first address line of 256 characters
- **THEN** the caller receives an invalid-stock-location failure

#### Scenario: Unassigned country
- **WHEN** a caller creates or updates a stock location with the country code `XX`
- **THEN** the caller receives an invalid-stock-location failure
- **AND** the stored stock locations do not change

### Requirement: Stock locations with an unknown address
A store that had fulfillment sets before stock locations existed SHALL have one stock location named `Unknown location`, with the country code `ZZ`, which ISO 3166-1 never assigns, until a manager replaces its address. The system SHALL NOT accept that code from a caller.

#### Scenario: Location from before
- **WHEN** a manager replaces the address of a stock location that has the country code `ZZ` with one in Spain
- **THEN** the stock location has the new address

#### Scenario: Unknown country sent
- **WHEN** a caller creates a stock location, or sends an address, with the country code `ZZ`
- **THEN** the caller receives an invalid-stock-location failure

### Requirement: Province of a stock location
A stock location SHALL have a province code when ISO 3166-2 divides its country, and the code SHALL be one of the subdivisions of that country, without the country prefix.

#### Scenario: Province missing
- **WHEN** a caller creates or updates a stock location in `ES` without a province code
- **THEN** the caller receives an invalid-stock-location failure

#### Scenario: Province of another country
- **WHEN** a caller creates a stock location in `ES` with the province code `CA-QC`
- **THEN** the caller receives an invalid-stock-location failure

#### Scenario: Country without provinces
- **WHEN** a caller creates a stock location without a province code in a country that ISO 3166-2 does not divide
- **THEN** the system stores it

### Requirement: Find stock locations
The system SHALL answer the stock locations that meet every filter, by identifier, by store, and by a part of their name, ordered by name and then by identifier, whole or by page.

#### Scenario: Stock locations of a store
- **WHEN** a caller finds the stock locations of a store
- **THEN** the answer has every stock location of that store and of no other

#### Scenario: Part of a name
- **WHEN** a store has Madrid warehouse and Lisbon shop, and a caller finds names that contain `MADRID`
- **THEN** the answer has only Madrid warehouse

#### Scenario: Text too short
- **WHEN** a caller finds names that contain a text of fewer than 3 characters once trimmed
- **THEN** the caller receives an invalid-query failure

### Requirement: Update a stock location
The system SHALL change the name, the address, or both, of a stock location of the store that a caller names. An address sent SHALL replace the whole address.

#### Scenario: Replace the address
- **WHEN** a stock location has a postal code and a caller sends an address without one
- **THEN** the stored address has no postal code

#### Scenario: Stock location of another store
- **WHEN** a caller updates a stock location through a store that does not own it
- **THEN** the caller receives a stock-location-not-found failure
- **AND** the stock location does not change

### Requirement: Delete stock locations
The system SHALL delete every stock location of the store that a caller names, or none of them, and SHALL refuse to delete one that a fulfillment set names.

#### Scenario: Stock location in use
- **WHEN** a caller deletes two stock locations and a fulfillment set names one of them
- **THEN** the caller receives a stock-location-in-use failure
- **AND** both stock locations remain

#### Scenario: Stock location of another store
- **WHEN** a caller deletes a stock location through a store that does not own it
- **THEN** the caller receives a stock-location-not-found failure

#### Scenario: Deleted store
- **WHEN** a store with stock locations and fulfillment sets is deleted and fulfillment applies it
- **THEN** its stock locations and its fulfillment sets are gone
