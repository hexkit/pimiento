# Spec Delta

## Purpose

Lets anyone learn which countries a store serves and in which currency, through the public HTTP API.

## ADDED Requirements

### Requirement: List the countries of a store over HTTP
`GET /v1/stores/{storeId}/countries` SHALL answer one page of the countries in the price regions of the store, without an access token, ordered by country code, each with its currency, and take `countryCodes`, `page`, and `pageSize`. It SHALL answer whether there is a next page, also when a page has fewer countries than its size.

#### Scenario: Two price regions
- **WHEN** a store has a price region in `eur` with Spain and Portugal and one in `gbp` with the United Kingdom
- **THEN** the page has `ES` and `PT` with `eur`, and `GB` with `gbp`

#### Scenario: Price region deleted meanwhile
- **WHEN** a store serves 120 countries, anyone lists the first 50, and a price region with one of them is deleted while the page is read
- **THEN** the page has the other 49 and says that there is a next page

#### Scenario: One country
- **WHEN** anyone sends `?countryCodes=FR` and the store does not serve France
- **THEN** the response status is 200 and the page is empty

#### Scenario: Unknown store
- **WHEN** anyone lists the countries of a store that does not exist
- **THEN** the response status is 404 with the code `store-not-found`

#### Scenario: Names of price regions
- **WHEN** anyone lists the countries of a store
- **THEN** the answer does not name or identify a price region
