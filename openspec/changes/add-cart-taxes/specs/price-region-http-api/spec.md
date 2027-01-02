# Spec Delta

## Purpose

Lets an admin or a store manager say through the public HTTP API whether the prices of a price region include taxes.

## ADDED Requirements

### Requirement: Prices with or without taxes over HTTP
The creation of a price region SHALL require `pricesIncludeTax`, an update MAY change it, and every answer of a price region SHALL carry it.

#### Scenario: Create without it
- **WHEN** a manager creates a price region without `pricesIncludeTax`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Change it
- **WHEN** a manager sends `PATCH /v1/stores/{storeId}/price-regions/{priceRegionId}` with only `pricesIncludeTax`
- **THEN** the response has the new value, and the same name, currency, and countries

### Requirement: Prices with or without taxes in the administration
The forms of a price region SHALL ask whether its prices include taxes, and its list SHALL show the answer.

#### Scenario: New price region
- **WHEN** a manager opens the form of a new price region
- **THEN** it proposes that the prices include taxes, and says what that means for the shopper
