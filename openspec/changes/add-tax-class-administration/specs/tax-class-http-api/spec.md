# Spec Delta

## Purpose

Lets admins and store managers manage the tax classes of a store through the public HTTP API.

## ADDED Requirements

### Requirement: Tax class operations
The HTTP API SHALL offer four tax class operations: `POST /v1/stores/{storeId}/tax-classes` creates one, `GET /v1/stores/{storeId}/tax-classes` lists them, `PATCH /v1/stores/{storeId}/tax-classes/{taxClassId}` renames one, and `DELETE /v1/stores/{storeId}/tax-classes/{taxClassId}` deletes one. A tax class SHALL be answered as exactly `id`, `name`, and `storeId`.

#### Scenario: Create a tax class
- **WHEN** a manager of the store sends `POST` with `{"name":"Books"}`
- **THEN** the response status is 201
- **AND** the body holds a new `id`, the name Books, and the store of the path

#### Scenario: Rename a tax class
- **WHEN** a manager of the store sends `PATCH` with `{"name":"Printed books"}`
- **THEN** the response status is 200 and the body holds the new name

#### Scenario: Delete a tax class
- **WHEN** a manager of the store sends `DELETE` for a tax class that no tax rule names
- **THEN** the response status is 204
- **AND** the list of the store no longer has it

### Requirement: Tax class access
Every tax class operation, reads included, SHALL need an admin or a manager of the store of the path, and SHALL check it before it reads the body or calls the tax service.

#### Scenario: Anonymous caller
- **WHEN** a caller without an access token sends any tax class operation
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: Manager of another store
- **WHEN** a user who manages only another store sends any tax class operation
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the tax service receives no call

### Requirement: List tax classes
The list SHALL answer one page, `{ items, page, pageSize }`, ordered by name and then by identifier. It SHALL accept `nameLike`, `ids` repeated once per value with 1 to 50 values, `page`, and `pageSize` up to 50, and SHALL refuse any other parameter.

#### Scenario: Search by name
- **WHEN** a store has Books, Clothing, and Notebooks and a manager sends `GET` with `?nameLike=OOK`
- **THEN** the items are Books and Notebooks, in that order

#### Scenario: Read some by identifier
- **WHEN** a manager sends `GET` with `?ids=a&ids=b` for two tax classes of the store
- **THEN** the items are those two

#### Scenario: Name too short
- **WHEN** a manager sends `GET` with `?nameLike=bo`
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Tax class failure codes
A tax class that the store of the path does not have SHALL be 404 `tax-class-not-found`, a name that another tax class of the store has 409 `tax-class-name-already-used`, a deletion of a tax class that a tax rule names 409 `tax-class-in-use`, an invalid name 400 `invalid-request`, and a tax service that cannot be reached 503 `service-unavailable`.

#### Scenario: Name already used
- **WHEN** a store has the tax class Books and a manager creates another Books in it
- **THEN** the response status is 409 with the code `tax-class-name-already-used`

#### Scenario: Tax class in use
- **WHEN** a tax rule names Books and a manager deletes Books
- **THEN** the response status is 409 with the code `tax-class-in-use`
- **AND** the store still has Books

#### Scenario: Tax class of another store
- **WHEN** an admin renames a tax class through a store that does not own it
- **THEN** the response status is 404 with the code `tax-class-not-found`
