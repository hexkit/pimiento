# Spec Delta

## MODIFIED Requirements

### Requirement: Store gRPC service
The system SHALL expose create, find, get, rename, and delete through an internal gRPC service whose listen address comes from the environment. The service SHALL NOT authenticate or authorize its caller. Each internal caller SHALL authenticate the end user, and SHALL let any signed-in user find or get stores and only an admin create, rename, or delete one, before it calls.

#### Scenario: The service checks no caller
- **WHEN** an internal caller sends a delete of a stored store with no credentials
- **THEN** the store is deleted

#### Scenario: A find through gRPC returns the stores
- **WHEN** an internal caller sends a find with the identifier of a stored store
- **THEN** the response carries that store's identifier and name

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

## ADDED Requirements

### Requirement: Get one store through gRPC
The gRPC service SHALL return the one store whose identifier the caller sends, under the store identifier rule. An identifier that no store has, or that is not a UUID, SHALL be a missing-store failure.

#### Scenario: A get returns the store
- **WHEN** an internal caller sends a get with the identifier of the store named Acme
- **THEN** the response carries that identifier and the name Acme

#### Scenario: A get by an uppercase identifier returns the store
- **WHEN** an internal caller sends a get with the identifier of store A written in uppercase
- **THEN** the response carries store A with its identifier in lowercase

#### Scenario: A get of an unknown store is not found
- **WHEN** an internal caller sends a get with a UUID that no store has
- **THEN** the status is `NOT_FOUND`
- **AND** the `ErrorInfo` reason is `STORE_NOT_FOUND`

#### Scenario: A get of a malformed identifier is not found
- **WHEN** an internal caller sends a get with `not-a-uuid`
- **THEN** the status is `NOT_FOUND`
- **AND** the system reads no store from the database
