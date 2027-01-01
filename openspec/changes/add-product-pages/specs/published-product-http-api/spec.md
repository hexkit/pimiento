# Spec Delta

## Purpose

Lets anyone read the published products of a store and their variants through the public HTTP API.

## ADDED Requirements

### Requirement: List published products over HTTP
`GET /v1/stores/{storeId}/published-products` SHALL answer one page of the published products of the store, without an access token, each with the identifier and the name of its store, and take `ids`, `page`, and a `pageSize` of at most 5, which is also its default.

#### Scenario: One product
- **WHEN** anyone sends `?ids=` with the identifier of a published product of the store
- **THEN** the response status is 200 and the page has only that product, with the name of its store

#### Scenario: Products at every limit
- **WHEN** anyone lists a page of 5 products, each with as many images, options, and values, and as much text, as a product can have
- **THEN** the response status is 200 and the page has the 5

#### Scenario: Page too large
- **WHEN** anyone sends a `pageSize` of 6
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Draft
- **WHEN** anyone sends the identifier of a draft, a manager of its store too
- **THEN** the response status is 200 and the page is empty

#### Scenario: Unknown store
- **WHEN** anyone lists the published products of a store that does not exist
- **THEN** the response status is 404 with the code `store-not-found`

### Requirement: List the variants of a published product over HTTP
`GET /v1/stores/{storeId}/published-products/{productId}/variants` SHALL answer one page of the variants of a published product, without an access token, each with its lowest price in each currency.

#### Scenario: Variants
- **WHEN** anyone lists the variants of a published product
- **THEN** the response status is 200 and each variant has its title, option values, images, and prices

#### Scenario: Not published
- **WHEN** anyone lists any page of the variants of a product that is a draft or does not exist
- **THEN** the response status is 404 with the code `product-not-found`

#### Scenario: Page past the last one
- **WHEN** a published product has 3 variants and anyone lists the second page of 50
- **THEN** the response status is 200 and the page is empty

### Requirement: No internal facts
The answers SHALL NOT carry a status, a stock code, a barcode, a customs code, a price set, a shipping profile, or a tax class.

#### Scenario: Variant with a stock code
- **WHEN** a variant has a stock code and anyone lists the variants of its product
- **THEN** no property of the answer has the stock code
