# Spec Delta

## Purpose

Records which users manage each store, and lets internal callers add, remove, and list the managers of a store.

## ADDED Requirements

### Requirement: Store manager
The system SHALL record a store manager as a store, a user reference, and the time the user was made a manager of that store. A user SHALL manage a store at most once. A store manager result SHALL be the store's identifier and the user's identifier, both in lowercase, and SHALL NOT include the recorded time or any other user data.

#### Scenario: A manager result carries both identifiers
- **WHEN** a caller lists the managers of store A, which user U manages
- **THEN** the result holds one manager with store A's identifier and user U's identifier

### Requirement: Add a store manager
The system SHALL make one user a manager of one store, naming both by identifier, after resolving the user under the user entity reference rules, and SHALL return the manager. Making a user a manager of a store they already manage SHALL succeed and change nothing.

#### Scenario: Add a manager
- **WHEN** a caller makes user U a manager of store A
- **THEN** the caller receives the manager with store A's and user U's identifiers
- **AND** a later list of store A's managers holds user U

#### Scenario: Adding twice keeps one manager
- **WHEN** a caller makes user U a manager of store A twice
- **THEN** both calls succeed
- **AND** store A lists user U once

#### Scenario: One user manages two stores
- **WHEN** a caller makes user U a manager of store A and of store B
- **THEN** both stores list user U

### Requirement: Add a store manager failures
A store identifier that no store has, or that is not a UUID, SHALL be a missing-store failure, checked before the user is resolved. A user that cannot be resolved SHALL be the user-not-found or user-directory-unavailable failure of the resolve rule. On any failure the system SHALL change nothing.

#### Scenario: An unknown store is not found
- **WHEN** a caller makes user U a manager of a UUID that no store has
- **THEN** the caller receives a missing-store failure
- **AND** auth receives no call

#### Scenario: An unknown user is not found
- **WHEN** a caller makes a UUID that no auth user has a manager of store A
- **THEN** the caller receives a user-not-found failure
- **AND** store A lists no new manager

#### Scenario: Auth being down fails an unresolved user
- **WHEN** the store application holds no reference to user U, auth cannot be reached, and a caller makes user U a manager of store A
- **THEN** the caller receives a user-directory-unavailable failure

#### Scenario: A deleted user cannot be added
- **WHEN** the store application applied the deletion of user U and a caller makes user U a manager of store A
- **THEN** the caller receives a user-not-found failure

#### Scenario: A store deleted during the add is not found
- **WHEN** a caller makes user U a manager of store A and another caller deletes store A before the manager is stored
- **THEN** the caller receives a missing-store failure

### Requirement: Remove a store manager
The system SHALL stop one user from managing one store, naming both by identifier, and SHALL return an empty result. Removing a user who does not manage the store, or an identifier that is not a UUID or that no user has, SHALL succeed and change nothing. A store identifier that no store has, or that is not a UUID, SHALL be a missing-store failure. Removing a manager SHALL NOT call auth and SHALL keep the user's reference.

#### Scenario: Remove a manager
- **WHEN** user U manages store A and a caller removes user U from store A
- **THEN** the caller receives an empty result
- **AND** store A no longer lists user U

#### Scenario: Removing a non-manager succeeds
- **WHEN** a caller removes user U from store A, which user U does not manage
- **THEN** the caller receives an empty result

#### Scenario: Removing from one store keeps the other
- **WHEN** user U manages stores A and B and a caller removes user U from store A
- **THEN** store B still lists user U

#### Scenario: Remove from an unknown store
- **WHEN** a caller removes user U from a UUID that no store has
- **THEN** the caller receives a missing-store failure

### Requirement: List store managers
The system SHALL return every manager of one store, naming it by identifier, ordered by the time each was added and then by user identifier, without calling auth. A store with no manager SHALL return an empty list. A store identifier that no store has, or that is not a UUID, SHALL be a missing-store failure.

#### Scenario: Managers are listed in the order they were added
- **WHEN** a caller makes user U and then user V managers of store A and lists store A's managers
- **THEN** the result is user U, then user V

#### Scenario: A store without managers lists none
- **WHEN** a caller lists the managers of a stored store that no user manages
- **THEN** the result is an empty list

#### Scenario: List an unknown store
- **WHEN** a caller lists the managers of a UUID that no store has
- **THEN** the caller receives a missing-store failure

### Requirement: Managers follow their store and user
Deleting a store SHALL remove its managers. Applying a user's deletion SHALL remove that user from every store they manage. Neither SHALL remove the other side.

#### Scenario: A deleted store loses its managers
- **WHEN** user U manages stores A and B and a caller deletes store A
- **THEN** store B still lists user U
- **AND** making user U a manager of a new store needs no call to auth

#### Scenario: A deleted user leaves every store
- **WHEN** user U manages stores A and B and the store application applies the deletion of user U
- **THEN** neither store lists user U
- **AND** stores A and B are still stored

### Requirement: Store manager gRPC service
The system SHALL expose add, remove, and list through an internal gRPC service, `StoreManagerService` in the store gRPC contract, with the RPCs `Add`, `Remove`, and `List`, served by the store gRPC service on its listen address. The service SHALL NOT authenticate or authorize its caller. Each internal caller SHALL authenticate the end user and SHALL let only an admin add, remove, or list managers before it calls.

#### Scenario: The service checks no caller
- **WHEN** an internal caller sends an add of user U to store A with no credentials
- **THEN** user U manages store A

#### Scenario: A list through gRPC returns the user identifiers
- **WHEN** an internal caller lists the managers of store A, which user U manages
- **THEN** the response carries store A's identifier and user U's identifier

### Requirement: Store manager gRPC status codes
The store manager gRPC service SHALL answer each failure with a status and a `google.rpc.ErrorInfo` with the domain `store.store.v1`, declared in the store gRPC contract: missing-store `NOT_FOUND` with `STORE_NOT_FOUND`, user-not-found `NOT_FOUND` with `USER_NOT_FOUND`, user-directory-unavailable `UNAVAILABLE` with `USER_DIRECTORY_UNAVAILABLE`, and an unreachable store database `UNAVAILABLE` with `STORE_DATABASE_UNAVAILABLE`.

#### Scenario: An unknown user is not found
- **WHEN** an internal caller adds a UUID that no auth user has to store A
- **THEN** the status is `NOT_FOUND`
- **AND** the `ErrorInfo` reason is `USER_NOT_FOUND` and the domain is `store.store.v1`

#### Scenario: Auth being down is unavailable
- **WHEN** auth cannot be reached and an internal caller adds an unreferenced user to store A
- **THEN** the status is `UNAVAILABLE`
- **AND** the `ErrorInfo` reason is `USER_DIRECTORY_UNAVAILABLE`

### Requirement: Unexpected store manager failures
The store manager gRPC service SHALL answer any failure without a reason in its status codes rule as `INTERNAL` without an `ErrorInfo`. No status SHALL include an internal error message or a stack trace.

#### Scenario: An unexpected failure is internal
- **WHEN** the store manager persistence fails with an error that names no store failure
- **THEN** the status is `INTERNAL`
- **AND** the trailer carries no `ErrorInfo` and no error message

### Requirement: Auth address configuration
The store gRPC service SHALL read the auth gRPC address from `PIMIENTO_STORE_AUTH_GRPC_ADDRESS`, a host and a port, and SHALL stop at startup when it is missing or invalid.

#### Scenario: A missing auth address stops startup
- **WHEN** `PIMIENTO_STORE_AUTH_GRPC_ADDRESS` is unset
- **THEN** the store gRPC service stops at startup
- **AND** the message names `PIMIENTO_STORE_AUTH_GRPC_ADDRESS`
