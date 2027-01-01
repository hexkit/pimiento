# stock-location-http-api Specification

## Purpose

Lets an admin or a store manager manage the stock locations of a store, and the one each fulfillment set uses, through the public HTTP API.

## Requirements

### Requirement: Stock location operations
The HTTP API SHALL offer the creation, list, update, and deletion of the stock locations of a store under `/v1/stores/{storeId}/stock-locations`, with the rules of the stock location capability.

#### Scenario: Create
- **WHEN** a manager of the store sends a valid stock location
- **THEN** the response status is 201 and the body is the stock location, with `null` for each field that is not set

#### Scenario: Unassigned country
- **WHEN** a manager sends a stock location with a country code that is not assigned
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Delete one in use
- **WHEN** a manager deletes a stock location that a fulfillment set names
- **THEN** the response status is 409 with the code `stock-location-in-use`

#### Scenario: Another store
- **WHEN** a manager updates or deletes a stock location of another store through their own
- **THEN** the response status is 404 with the code `stock-location-not-found`

### Requirement: Stock location access
Every stock location operation SHALL be allowed only to an admin or a manager of the store of the path.

#### Scenario: Member
- **WHEN** a signed-in user who does not manage the store lists its stock locations
- **THEN** the response status is 403 with the code `forbidden`

#### Scenario: Anonymous
- **WHEN** a caller without an access token lists the stock locations of a store
- **THEN** the response status is 401 with the code `authentication-required`

### Requirement: List stock locations
The list SHALL answer one page, and take `nameLike`, `ids`, `page`, and `pageSize` like the other lists of a store.

#### Scenario: Read some by identifier
- **WHEN** a manager lists stock locations with `?ids=a&ids=b`
- **THEN** the page has only those of the store with one of the identifiers

### Requirement: Stock location of a fulfillment set
The creation of a fulfillment set SHALL require `stockLocationId`, `PATCH /v1/stores/{storeId}/fulfillment-sets/{fulfillmentSetId}` SHALL change its name or its stock location, and every answer with a fulfillment set SHALL carry its `stockLocationId`. The list of fulfillment sets SHALL take `stockLocationIds`, repeated once for each value.

#### Scenario: What stops a deletion
- **WHEN** a manager lists the fulfillment sets of a store with `?stockLocationIds=a&stockLocationIds=b`
- **THEN** the page has only those that name one of the two

#### Scenario: Create without a stock location
- **WHEN** a manager creates a fulfillment set without `stockLocationId`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Unknown stock location
- **WHEN** a manager creates or updates a fulfillment set with a stock location its store does not have
- **THEN** the response status is 404 with the code `stock-location-not-found`

#### Scenario: Change the stock location
- **WHEN** a manager sends `PATCH` with another stock location of the store
- **THEN** the response status is 200 and the body carries the new `stockLocationId`
