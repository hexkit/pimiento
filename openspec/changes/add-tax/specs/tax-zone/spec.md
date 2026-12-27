# Spec Delta

## Purpose

Describes the areas of the world where a store charges a tax, including the territories inside a country that are taxed apart, and decides whether an address is in one.

## ADDED Requirements

### Requirement: Tax zone areas
The system SHALL store a tax zone with a name of 1 to 128 characters and its areas. Each area is included or excluded, names a country, and can narrow it by province, by city, and by postal code. A postal code is exact, a prefix, or a range.

#### Scenario: Country without some provinces
- **WHEN** a caller creates a tax zone that includes ES and excludes its provinces GC, TF, CE, and ML
- **THEN** the system stores the tax zone with its five areas

#### Scenario: No included area
- **WHEN** a caller creates a tax zone without areas, or with excluded areas only
- **THEN** the caller receives an invalid-tax-zone failure

#### Scenario: Unassigned code
- **WHEN** an area has a country code or a province code that ISO 3166 does not assign
- **THEN** the caller receives an invalid-tax-zone failure

#### Scenario: Malformed range
- **WHEN** a postal code range has ends of different lengths, or ends before it starts
- **THEN** the caller receives an invalid-tax-zone failure

### Requirement: Address in a tax zone
The system SHALL consider an address in a tax zone when at least one included area covers it and no excluded area does. An area covers an address when all the fields the area sets match. Cities match whatever their case, surrounding spaces, and encoding of accents, and postal codes whatever their case, spaces, and hyphens.

#### Scenario: Excluded province
- **WHEN** a tax zone includes ES and excludes the province TF
- **THEN** an address in ES with the province M is in the tax zone
- **AND** an address in ES with the province TF is not

#### Scenario: Postal codes
- **WHEN** a tax zone includes the US postal codes that start with 902 and excludes 90210
- **THEN** 90211 is in the tax zone and 90210 is not

#### Scenario: Postal code written in another way
- **WHEN** an area names the postal code "SW1A 1AA"
- **THEN** it covers an address whose postal code is "sw1a1aa"

#### Scenario: ZIP code with four more digits
- **WHEN** an area of the US names the postal code 90210, or a range that contains it
- **THEN** it covers an address whose postal code is 90210-1234

#### Scenario: City
- **WHEN** an area names the city Madrid
- **THEN** it covers an address whose city is " madrid "

#### Scenario: Accent as a character of its own
- **WHEN** an area names the city Málaga with "á" as one character
- **THEN** it covers an address whose city writes the accent as a separate character

### Requirement: Undecided address
The system SHALL treat an address as undecided for a tax zone, and never as inside or outside, when a field that would decide it is unknown.

#### Scenario: Province needed
- **WHEN** a tax zone includes ES and excludes the province TF, and an address has only the country ES
- **THEN** the address is undecided, and the province is what is missing

#### Scenario: Last four digits of a ZIP code needed
- **WHEN** an area of the US names the postal code 90210-1234, and the postal code of an address is 90210
- **THEN** the address is undecided, and the postal code is what is missing

#### Scenario: Last four digits of a ZIP code not needed
- **WHEN** an area of the US names the postal codes from 90210-0000 to 90210-9999, and the postal code of an address is 90210
- **THEN** the address is in the tax zone

#### Scenario: Province not needed
- **WHEN** the same tax zone is tested with an address that has only the country FR
- **THEN** the address is not in the tax zone

### Requirement: Change a tax zone
The system SHALL change the name of a tax zone of the store, and replace all of its areas, when a caller submits them.

#### Scenario: Replace the areas
- **WHEN** a caller updates a tax zone with a new list of areas
- **THEN** the tax zone has those areas only

#### Scenario: Tax zone of another store
- **WHEN** a caller updates a tax zone through a store that does not own it
- **THEN** the caller receives a tax-zone-not-found failure

### Requirement: Find tax zones
The system SHALL answer the tax zones that meet every filter, by identifier and by store, with their areas, ordered by name and then by identifier, whole or by page.

#### Scenario: Tax zones of a store
- **WHEN** a caller finds the tax zones of a store
- **THEN** the answer has every tax zone of that store with its areas, and none of another store

### Requirement: Delete tax zones
The system SHALL delete every tax zone of the store that a caller names, or none of them, and SHALL refuse to delete one that a tax or a condition names.

#### Scenario: Tax zone in use
- **WHEN** a caller deletes a tax zone where a tax is charged
- **THEN** the caller receives a tax-zone-in-use failure
- **AND** the tax zone remains
