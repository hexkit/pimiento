# Spec Delta

## Purpose

Lets admins and store managers manage the tax zones, taxes, tax rules, and tax requirements of a store through the public HTTP API.

## ADDED Requirements

### Requirement: Tax operations
The HTTP API SHALL offer `POST` and `GET` on `/v1/stores/{storeId}/tax-zones`, `/v1/stores/{storeId}/taxes`, `/v1/stores/{storeId}/tax-requirements`, and `/v1/stores/{storeId}/taxes/{taxId}/tax-rules`, and `PATCH` and `DELETE` on one item of each. A creation SHALL answer 201 and an update 200, both with the whole item, and a deletion 204 without a body. An answer SHALL hold every property, with `null` for the ones that are not set.

#### Scenario: Create a tax zone
- **WHEN** a manager creates a tax zone that includes Spain and excludes its province `TF`
- **THEN** the response status is 201
- **AND** the body holds both areas in the order sent

#### Scenario: Create a tax rule
- **WHEN** a manager creates a tax rule with the rank 10, one tax class, and a rate of 4% sent as the value 4 with 2 decimals
- **THEN** the response status is 201
- **AND** the body holds the same rank, tax class, and rate

#### Scenario: Read back what was written
- **WHEN** a manager creates a tax rule with one condition of every kind and lists the tax rules of the tax
- **THEN** the listed conditions and treatment equal the ones sent

#### Scenario: Delete a tax
- **WHEN** a manager deletes a tax that no other tax refers to
- **THEN** the response status is 204
- **AND** its tax rules are gone

### Requirement: Tax access
Every tax operation, reads included, SHALL need an admin or a manager of the store of the path, and SHALL check it before it reads the body or calls the tax service.

#### Scenario: Anonymous caller
- **WHEN** a caller without an access token sends any tax operation
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: Manager of another store
- **WHEN** a user who manages only another store sends any tax operation
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the tax service receives no call

### Requirement: Tax lists
Each list SHALL answer one page, `{ items, page, pageSize }`, and accept `ids` repeated once per value with 1 to 50 values, `page`, and `pageSize` up to 50. Tax zones, taxes, and tax requirements SHALL also accept `nameLike` and be ordered by name and then by identifier. Tax rules SHALL be ordered by rank. Any other parameter SHALL be refused.

#### Scenario: Search taxes by name
- **WHEN** a store has the taxes IGIC and IVA and a manager lists the taxes with `?nameLike=igi`
- **THEN** the only item is IGIC

#### Scenario: Tax rules by rank
- **WHEN** a tax has tax rules with the ranks 30, 10, and 20
- **THEN** the list answers them as 10, 20, and 30

#### Scenario: Tax rules of an unknown tax
- **WHEN** a manager lists the tax rules of a tax that the store does not have
- **THEN** the response status is 404 with the code `tax-not-found`

#### Scenario: Tax without tax rules
- **WHEN** a manager lists the tax rules of a tax of the store that has none
- **THEN** the response status is 200 and there are no items

### Requirement: Tax updates
An update SHALL change only the fields sent. Areas, relations, steps, the validity, the match, and the treatment SHALL each be replaced whole when sent. The scope of a tax and of a tax requirement SHALL be refused in an update.

#### Scenario: Rename a tax zone
- **WHEN** a manager updates only the name of a tax zone
- **THEN** its areas do not change

#### Scenario: Remove every relation
- **WHEN** a manager updates a tax with an empty list of relations
- **THEN** the tax has no relations

#### Scenario: Change the scope
- **WHEN** a manager updates a tax with a `scope`
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Missing tax records
An item of the path that the store does not have, or a tax rule that belongs to another tax, SHALL be 404 with `tax-zone-not-found`, `tax-not-found`, `tax-rule-not-found`, or `tax-requirement-not-found`. A record that a body names and the store does not have SHALL be the same 404, with `tax-class-not-found` for a tax class. The operation SHALL then change nothing.

#### Scenario: Tax rule of another tax
- **WHEN** a manager updates a tax rule through the path of another tax of the store
- **THEN** the response status is 404 with the code `tax-rule-not-found`

#### Scenario: Tax class of another store
- **WHEN** a manager creates a tax rule that names a tax class of another store
- **THEN** the response status is 404 with the code `tax-class-not-found`
- **AND** the tax has no new tax rule

### Requirement: Tax conflicts
A deletion of an item that another one names SHALL be 409 with `tax-zone-in-use`, `tax-in-use`, or `tax-requirement-in-use`. A rank that another tax rule of the tax has SHALL be 409 `tax-rule-rank-already-used`, and relations that form a cycle 409 `tax-relation-cycle`. The operation SHALL then change nothing.

#### Scenario: Tax zone in use
- **WHEN** a manager deletes a tax zone that a tax names
- **THEN** the response status is 409 with the code `tax-zone-in-use`

#### Scenario: Relations in a cycle
- **WHEN** the base of tax A includes tax B and a manager makes the base of B include A
- **THEN** the response status is 409 with the code `tax-relation-cycle`

#### Scenario: Rank already used
- **WHEN** a tax has a tax rule with the rank 10 and a manager creates another with the rank 10
- **THEN** the response status is 409 with the code `tax-rule-rank-already-used`

### Requirement: Invalid tax requests and outages
Any other value that the tax application refuses SHALL be 400 `invalid-request`, and a tax service that cannot be reached SHALL be 503 `service-unavailable`.

#### Scenario: Formula that the scope does not allow
- **WHEN** a manager creates a percentage tax rule for a tax of the whole order
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Unassigned country code
- **WHEN** a manager creates a tax zone that includes the country `ZZ`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: Tax service down
- **WHEN** the tax service cannot be reached and a manager lists the taxes of a store
- **THEN** the response status is 503 with the code `service-unavailable`
