# store Specification

## Purpose

Records the stores of the platform, and lets callers create a store, find stores by identifier, rename one, and delete one.

## Requirements

### Requirement: Store result
The system SHALL return a store as its identifier and its name.

#### Scenario: Create or find returns the store fields
- **WHEN** a caller creates or finds a store named Acme
- **THEN** the result contains that identifier and the name Acme
- **AND** the result does not include a created time or an updated time

### Requirement: Create a store
The system SHALL store the store a caller submits, assign it a new UUID version 4, and keep the submitted name. After storing it, the system SHALL read that store by its identifier in a separate step and return that read.

#### Scenario: Create a store
- **WHEN** a caller creates a store named Acme
- **THEN** the system stores that one store
- **AND** the identifier is a new UUID version 4
- **AND** the caller receives that identifier and the name Acme

#### Scenario: The store is gone before the read
- **WHEN** a caller creates a store and another caller deletes it before the following read
- **THEN** the caller receives a missing-store failure

### Requirement: Store name
The system SHALL accept a name of 1 through 128 Unicode code points that is well-formed Unicode, contains no control character (general category Cc), and neither starts nor ends with a White_Space character, and SHALL store that name unchanged. Any other name SHALL be an invalid-store failure on create and on rename, and the system SHALL change no store.

#### Scenario: A one-character name is stored
- **WHEN** a caller creates a store named A
- **THEN** the system stores the name A

#### Scenario: Inner spaces and letter case are kept
- **WHEN** a caller creates a store named `Acme Outlet North`
- **THEN** the system stores the name `Acme Outlet North`

#### Scenario: A name of the maximum length is stored
- **WHEN** a caller creates a store whose name is 128 code points, each an emoji outside the Basic Multilingual Plane
- **THEN** the system stores that name

#### Scenario: A name longer than the maximum is rejected
- **WHEN** a caller creates a store whose name is 129 code points
- **THEN** the caller receives an invalid-store failure
- **AND** the system stores no store

#### Scenario: An empty name is rejected
- **WHEN** a caller creates a store with an empty name
- **THEN** the caller receives an invalid-store failure
- **AND** the system stores no store

#### Scenario: A name of only spaces is rejected
- **WHEN** a caller creates a store named with three spaces
- **THEN** the caller receives an invalid-store failure

#### Scenario: A leading or trailing space is rejected
- **WHEN** a caller creates a store named ` Acme`, and another caller creates a store named `Acme `
- **THEN** each caller receives an invalid-store failure
- **AND** the system stores no store

#### Scenario: A non-breaking space at an edge is rejected
- **WHEN** a caller creates a store whose name is `Acme` followed by U+00A0 NO-BREAK SPACE
- **THEN** the caller receives an invalid-store failure

#### Scenario: A control character is rejected
- **WHEN** a caller creates a store whose name is `Ac`, U+0000 NULL, then `me`, and another caller creates a store whose name is `Acme`, a line feed, then `North`
- **THEN** each caller receives an invalid-store failure
- **AND** the system stores no store

#### Scenario: A name that is not well-formed Unicode is rejected
- **WHEN** a caller creates a store whose name is `Acme` followed by a lone high surrogate, U+D800
- **THEN** the caller receives an invalid-store failure
- **AND** the system stores no store

#### Scenario: Letters from any script are stored
- **WHEN** a caller creates a store named `Pimientos Ñandú 東京`
- **THEN** the system stores the name `Pimientos Ñandú 東京`

#### Scenario: A rename to an invalid name is rejected
- **WHEN** a caller renames a stored store to an empty name
- **THEN** the caller receives an invalid-store failure
- **AND** the stored name is unchanged

### Requirement: Unique name
The system SHALL reject a create or a rename whose name is already stored on another store as a name-already-used failure, and SHALL leave every store unchanged. Names SHALL be compared exactly, code point by code point.

#### Scenario: Create repeats a name
- **WHEN** a store named Acme is stored and a caller creates a store named Acme
- **THEN** the caller receives a name-already-used failure
- **AND** the system stores no second store

#### Scenario: Rename to another store's name
- **WHEN** stores named Acme and Globex are stored and a caller renames Globex to Acme
- **THEN** the caller receives a name-already-used failure
- **AND** both stored names are unchanged

#### Scenario: Names differing in case are distinct
- **WHEN** a store named Acme is stored and a caller creates a store named acme
- **THEN** the system stores the second store

#### Scenario: Concurrent creates with one name
- **WHEN** two callers create a store named Acme at the same time
- **THEN** one caller receives the created store
- **AND** the other caller receives a name-already-used failure

### Requirement: Rename one store
The system SHALL rename one stored store, naming it by its identifier, and SHALL leave the identifier unchanged. After the rename is stored, the system SHALL read that store in a separate step and return that read.

#### Scenario: Rename a store
- **WHEN** a caller renames a stored store from Acme to Acme Outlet
- **THEN** the caller receives the same identifier and the name Acme Outlet

#### Scenario: Rename to the current name
- **WHEN** a caller renames a store named Acme to Acme
- **THEN** the caller receives that store with the name Acme

#### Scenario: Rename an unknown store
- **WHEN** a caller renames an identifier that no store has
- **THEN** the caller receives a missing-store failure
- **AND** every store is unchanged

#### Scenario: Rename with an identifier that cannot exist
- **WHEN** a caller renames the identifier `not-a-uuid`
- **THEN** the caller receives a missing-store failure

#### Scenario: The store is deleted before the read
- **WHEN** a caller renames a store and another caller deletes it before the following read
- **THEN** the caller receives a missing-store failure

### Requirement: Delete one store
The system SHALL remove one stored store, naming it by its identifier, and SHALL return an empty result. Deleting an identifier that no store has, or that is not a UUID, SHALL be a missing-store failure.

#### Scenario: Delete a stored store
- **WHEN** a caller deletes a stored store
- **THEN** the caller receives an empty result
- **AND** a later find of its identifier returns no store

#### Scenario: A deleted store's name can be used again
- **WHEN** a caller deletes the store named Acme and then creates a store named Acme
- **THEN** the system stores the new store with a new identifier

#### Scenario: Delete an unknown store
- **WHEN** a caller deletes an identifier that no store has
- **THEN** the caller receives a missing-store failure

### Requirement: Store identifiers
Every operation that names a store SHALL match its identifier as a hyphenated UUID, regardless of the letter case of its hexadecimal digits. Every result SHALL carry identifiers in lowercase. Any other spelling, such as a UUID without hyphens or in braces, SHALL match no store.

#### Scenario: A rename by an uppercase identifier renames the store
- **WHEN** a caller renames store A to Acme Outlet, writing its identifier in uppercase
- **THEN** the caller receives store A with its identifier in lowercase and the name Acme Outlet

#### Scenario: A delete by an uppercase identifier deletes the store
- **WHEN** a caller deletes store A, writing its identifier in uppercase
- **THEN** a later find of its identifier returns no store

#### Scenario: A UUID without hyphens matches no store
- **WHEN** a caller renames store A, writing its identifier without hyphens
- **THEN** the caller receives a missing-store failure
- **AND** store A is unchanged

### Requirement: Find stores by identifier
The system SHALL return the stores whose identifiers the caller submits, each at most once, in no specified order. An identifier that no store has, or that matches no store under the identifier rule, SHALL add nothing to the result and SHALL NOT be a failure.

#### Scenario: Find two stores
- **WHEN** stores A and B are stored and a caller finds the identifiers of A and B
- **THEN** the caller receives both stores

#### Scenario: Unknown and malformed identifiers add nothing
- **WHEN** store A is stored and a caller finds the identifier of A, an unknown UUID, and `not-a-uuid`
- **THEN** the caller receives only store A

#### Scenario: A repeated identifier returns one store
- **WHEN** a caller finds the identifier of store A twice
- **THEN** the caller receives store A once

#### Scenario: An uppercase identifier matches
- **WHEN** a caller finds the identifier of store A written in uppercase
- **THEN** the caller receives store A with its identifier in lowercase

#### Scenario: No identifiers find nothing
- **WHEN** a caller finds with no identifiers
- **THEN** the caller receives no store

### Requirement: Store gRPC service
The system SHALL expose create, find many, find one, rename, and delete through an internal gRPC service whose listen address comes from the environment. The service SHALL NOT authenticate or authorize its caller. Each internal caller SHALL authenticate the end user, and SHALL let any signed-in user find stores and only an admin create, rename, or delete one, before it calls. The service SHALL treat an empty identifier list on a find as no identifier constraint.

#### Scenario: The service checks no caller
- **WHEN** an internal caller sends a delete of a stored store with no credentials
- **THEN** the store is deleted

#### Scenario: A find through gRPC returns the stores
- **WHEN** an internal caller sends a find with the identifier of a stored store
- **THEN** the response carries that store's identifier and name

#### Scenario: Service find with an empty identifier list
- **WHEN** an internal caller sends a find with an empty identifier list and no other filter
- **THEN** the response carries every stored store

#### Scenario: An update through gRPC returns the renamed store
- **WHEN** an internal caller sends an update of a stored store to the name Acme Outlet
- **THEN** the response carries that store with the name Acme Outlet

#### Scenario: The listen address comes from the environment
- **WHEN** the configured gRPC host is `0.0.0.0` and the port is `50054`
- **THEN** the service listens on `0.0.0.0:50054`

### Requirement: Store gRPC status codes
The gRPC service SHALL answer each failure with this status and, in the `google.rpc.ErrorInfo` of the `grpc-status-details-bin` trailer, the domain `store.store.v1` and this reason: invalid-store `INVALID_ARGUMENT` with `INVALID_STORE`, missing-store `NOT_FOUND` with `STORE_NOT_FOUND`, name-already-used `ALREADY_EXISTS` with `STORE_NAME_ALREADY_USED`, and a store database that cannot be reached `UNAVAILABLE` with `STORE_DATABASE_UNAVAILABLE`. The reasons SHALL be declared in the store gRPC contract. Any other failure SHALL be `INTERNAL` without an `ErrorInfo`. The status details and the trailer SHALL NOT include an internal error message or a stack trace.

#### Scenario: An invalid name is an invalid argument
- **WHEN** an internal caller sends a create with an empty name
- **THEN** the status is `INVALID_ARGUMENT`
- **AND** the `ErrorInfo` has the domain `store.store.v1` and the reason `INVALID_STORE`
- **AND** the system stores no store

#### Scenario: A missing store is not found
- **WHEN** an internal caller sends a delete of an identifier that no store has
- **THEN** the status is `NOT_FOUND`
- **AND** the `ErrorInfo` has the domain `store.store.v1` and the reason `STORE_NOT_FOUND`

#### Scenario: A rename to an unknown identifier is not found
- **WHEN** an internal caller sends an update of an identifier that no store has
- **THEN** the status is `NOT_FOUND`
- **AND** the `ErrorInfo` reason is `STORE_NOT_FOUND`

#### Scenario: A repeated name already exists
- **WHEN** a store named Acme is stored and an internal caller sends a create, or an update of another store, with the name Acme
- **THEN** each status is `ALREADY_EXISTS`
- **AND** each `ErrorInfo` reason is `STORE_NAME_ALREADY_USED`
- **AND** every store is unchanged

#### Scenario: An unreachable database is unavailable
- **WHEN** the store database cannot be reached and an internal caller sends a find
- **THEN** the status is `UNAVAILABLE`
- **AND** the `ErrorInfo` reason is `STORE_DATABASE_UNAVAILABLE`

#### Scenario: An unexpected failure is internal and hides its cause
- **WHEN** an unexpected failure happens while an internal caller sends a find
- **THEN** the status is `INTERNAL`
- **AND** the trailer carries no `ErrorInfo`
- **AND** the status details do not contain the failure's message

#### Scenario: A find of unknown identifiers is not a failure
- **WHEN** an internal caller sends a find with an unknown UUID and `not-a-uuid`
- **THEN** the status is `OK` and the response carries no store

### Requirement: Find one store through gRPC
The gRPC service SHALL return the first store that a find of many with the same filters returns, under the store identifier rule. An identifier that no store has, or that is not a UUID, SHALL return no store and SHALL NOT be a failure.

#### Scenario: A find of one returns the store
- **WHEN** an internal caller finds one store with the identifier of the store named Acme
- **THEN** the response carries that identifier and the name Acme

#### Scenario: A find of one by an uppercase identifier returns the store
- **WHEN** an internal caller finds one store with the identifier of store A written in uppercase
- **THEN** the response carries store A with its identifier in lowercase

#### Scenario: A find of one unknown store is not a failure
- **WHEN** an internal caller finds one store with a UUID that no store has
- **THEN** the status is `OK` and the response carries no store

#### Scenario: A find of one malformed identifier is not a failure
- **WHEN** an internal caller finds one store with `not-a-uuid`
- **THEN** the status is `OK` and the response carries no store
- **AND** the system reads no store from the database
