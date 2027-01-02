# Spec Delta

## Purpose

Describes the areas of the world where a store charges a tax, including the territories inside a country that are taxed apart, and decides whether an address is in one.

## ADDED Requirements

### Requirement: Regions and their provinces
An area that names a subdivision SHALL cover the addresses in every subdivision that it contains. An address that names only a subdivision around the one of the area SHALL be undecided, with its province as what is missing. Two places SHALL be in the same province when their subdivisions are the same or one contains the other.

#### Scenario: Region excluded
- **WHEN** a tax zone includes ES and excludes the Canary Islands, `CN`
- **THEN** an address in ES with the province `TF` is not in the tax zone
- **AND** an address in ES with the province `M` is

#### Scenario: Address with only a region
- **WHEN** a tax zone includes the province `TF` of ES, and an address names only the Canary Islands, `CN`
- **THEN** the address is undecided, and the province is what is missing

#### Scenario: Another region
- **WHEN** a tax zone includes the Canary Islands, `CN`, and an address names the province `M`
- **THEN** the address is not in the tax zone

#### Scenario: Stock location named by its region
- **WHEN** a tax rule asks whether the origin and the destination are in the same province, the origin names the community `MD`, and the destination names its province `M`
- **THEN** they are
