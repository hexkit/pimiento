# stock-location-administration Specification

## Purpose

Lets an admin or a store manager set up in the storefront administration where the goods of a store leave from.

## Requirements

### Requirement: Manage stock locations in the administration
The administration of a store SHALL have a page that lists its stock locations and lets an admin or a manager create, find by name, update, and delete them.

#### Scenario: Create a stock location
- **WHEN** a manager submits a name and an address, with a province chosen from those of the country
- **THEN** the page lists the new stock location

#### Scenario: Delete one in use
- **WHEN** a manager deletes a stock location that a fulfillment set names
- **THEN** the page says that fulfillment sets still use it
- **AND** the stock location remains

### Requirement: Choose the stock location of a fulfillment set
The form that creates a fulfillment set SHALL ask for one of the stock locations of the store, and the page of a fulfillment set SHALL show its stock location and let a manager change it.

#### Scenario: Store without stock locations
- **WHEN** a manager opens the fulfillment sets of a store that has no stock location
- **THEN** the page says that one is needed first and links to where to create it

#### Scenario: Change the stock location
- **WHEN** a manager chooses another stock location on the page of a fulfillment set
- **THEN** the page shows the new one
