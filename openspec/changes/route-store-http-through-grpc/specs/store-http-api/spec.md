# Spec Delta

## MODIFIED Requirements

### Requirement: Store operations count no attempts
The store operations SHALL count no attempt and SHALL NOT depend on the attempt counts. They SHALL depend on the access token store and on the store service, and SHALL be 503 with the code `service-unavailable` when the access token store cannot be read.

#### Scenario: A read works while attempts are limited
- **WHEN** the caller's client address is over the sign-in limit and a member reads a store with a live access token
- **THEN** the response status is 200

#### Scenario: A token store outage fails closed
- **WHEN** the token store is unavailable and an admin sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no store

## ADDED Requirements

### Requirement: Store operations go through the store service
Each store operation SHALL authenticate the caller first, and only then call the internal store service. The HTTP API SHALL read and change stores only through that service, and SHALL answer each store failure the service names with the code the store failure codes rule gives it.

#### Scenario: A refused caller reaches no store service
- **WHEN** a member sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the store service receives no call

#### Scenario: A missing store named by the store service is not found
- **WHEN** a member sends `GET /v1/stores/{storeId}` and the store service answers that no store has the identifier
- **THEN** the response status is 404 with the code `store-not-found`

#### Scenario: A repeated name named by the store service is a conflict
- **WHEN** an admin sends `PATCH /v1/stores/{storeId}` and the store service answers that another store has the name
- **THEN** the response status is 409 with the code `store-name-already-used`

#### Scenario: An invalid name named by the store service is refused
- **WHEN** an admin sends `POST /v1/stores` and the store service answers that the name is invalid
- **THEN** the response status is 422 with the code `invalid-store`

### Requirement: Store service outage
When the store service cannot be reached, does not answer within 5 seconds, or answers that the store database cannot be reached, a store operation SHALL be 503 with the code `service-unavailable`. Any other store service failure that does not name a store failure SHALL be 500 with the code `internal-error`. Neither response SHALL include the store service's message.

#### Scenario: An unreachable store service is unavailable
- **WHEN** the store service is not running and a member sends `GET /v1/stores/{storeId}` with a live access token
- **THEN** the response status is 503 with the code `service-unavailable`

#### Scenario: A slow store service is unavailable
- **WHEN** the store service does not answer within 5 seconds and an admin sends `PATCH /v1/stores/{storeId}` with the name Acme Outlet
- **THEN** the response status is 503 with the code `service-unavailable`

#### Scenario: A store database outage is unavailable
- **WHEN** the store database cannot be reached and an admin sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no store

#### Scenario: A create that timed out may have stored the store
- **WHEN** an admin sends `POST /v1/stores` with the name Acme, the store service stores it but answers after 5 seconds, and the admin sends the same request again
- **THEN** the first response status is 503 with the code `service-unavailable`
- **AND** the second response status is 409 with the code `store-name-already-used`

#### Scenario: An unexpected store service failure is internal
- **WHEN** the store service answers an unexpected failure to a read
- **THEN** the response status is 500 with the code `internal-error`
- **AND** the response body has only `type`, `title`, `status`, and `code`
