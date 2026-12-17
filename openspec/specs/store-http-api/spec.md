# store-http-api Specification

## Purpose

Lets signed-in users read a store, and admins create and rename stores, through the public HTTP API.

## Requirements

### Requirement: Store operations
The HTTP API SHALL offer exactly three store operations, each needing an access token: `POST /v1/stores` with a JSON body creates a store, `PATCH /v1/stores/{storeId}` with a JSON body renames one, and `GET /v1/stores/{storeId}` without a body reads one. It SHALL NOT offer an operation that deletes a store or lists stores.

#### Scenario: Delete is not offered
- **WHEN** an admin with a live access token sends `DELETE /v1/stores/{storeId}` for a stored store
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `GET, PATCH`
- **AND** the store is still stored

#### Scenario: Listing is not offered
- **WHEN** a member with a live access token sends `GET /v1/stores`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `POST`

#### Scenario: The OpenAPI document describes the store operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the document has the three store operations under the `stores` tag
- **AND** each of them requires the bearer scheme

### Requirement: Store access
Every store operation SHALL authenticate the caller under the bearer authentication rule before it reads or changes a store. Reading a store SHALL be allowed to any signed-in user, whose roles always include member or admin. Creating and renaming a store SHALL need the admin role, under the role check rule.

#### Scenario: An anonymous read is refused
- **WHEN** a caller sends `GET /v1/stores/{storeId}` for a stored store with no `authorization` header
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the response does not contain the store name

#### Scenario: An anonymous caller cannot learn whether a store exists
- **WHEN** a caller without an access token reads a stored identifier and an unknown identifier
- **THEN** both responses are 401 with the code `authentication-required`
- **AND** the two response bodies are identical

#### Scenario: A member reads a store
- **WHEN** a user with only the role member sends `GET /v1/stores/{storeId}` for a stored store with a live access token
- **THEN** the response status is 200

#### Scenario: An admin reads a store
- **WHEN** a user with the roles admin and member sends `GET /v1/stores/{storeId}` for a stored store with a live access token
- **THEN** the response status is 200

#### Scenario: A member cannot create a store
- **WHEN** a user with only the role member sends `POST /v1/stores` with the name Acme and a live access token
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the system stores no store

#### Scenario: A member cannot rename a store
- **WHEN** a user with only the role member sends `PATCH /v1/stores/{storeId}` with the name Globex for a stored store named Acme
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the stored name is Acme

#### Scenario: A revoked token cannot create a store
- **WHEN** an admin signed out and sends `POST /v1/stores` with the name Acme and the revoked token
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the system stores no store

### Requirement: Store representation
A success response that carries a store SHALL be `application/json` with exactly the store's `id` and `name`. It SHALL NOT include a created time or an updated time.

#### Scenario: A read returns the identifier and the name
- **WHEN** a member reads a stored store named Acme
- **THEN** the response body is exactly that `id` and `name` `Acme`

### Requirement: Store operation bodies
The `POST /v1/stores` body and the `PATCH /v1/stores/{storeId}` body SHALL each be exactly `name`, a string, under the request shape rule.

#### Scenario: An unknown field is rejected
- **WHEN** an admin sends `POST /v1/stores` with `name` Acme and `id` set to a UUID
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no store

#### Scenario: A rename needs the name
- **WHEN** an admin sends `PATCH /v1/stores/{storeId}` with an empty JSON object
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A name that is not a string is rejected
- **WHEN** an admin sends `POST /v1/stores` with `name` `42` as a JSON number
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A query string on a read is rejected
- **WHEN** a member sends `GET /v1/stores/{storeId}?fields=name` with a live access token
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Create a store over HTTP
`POST /v1/stores` SHALL create a store under the create, name, and unique name rules of the store capability, and answer 201 with the created store.

#### Scenario: An admin creates a store
- **WHEN** an admin sends `POST /v1/stores` with the name Acme and a live access token
- **THEN** the response status is 201
- **AND** the body is a new identifier and the name Acme

#### Scenario: A repeated name is a conflict
- **WHEN** a store named Acme is stored and an admin sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 409 with the code `store-name-already-used`

#### Scenario: An invalid name is refused
- **WHEN** an admin sends `POST /v1/stores` with a name of 129 code points
- **THEN** the response status is 422 with the code `invalid-store`

### Requirement: Rename a store over HTTP
`PATCH /v1/stores/{storeId}` SHALL rename the store with that identifier under the rename, name, and unique name rules of the store capability, and answer 200 with the renamed store.

#### Scenario: An admin renames a store
- **WHEN** an admin sends `PATCH /v1/stores/{storeId}` with the name Acme Outlet for a stored store named Acme
- **THEN** the response status is 200
- **AND** the body is that identifier and the name Acme Outlet

#### Scenario: Renaming an unknown store is not found
- **WHEN** an admin sends `PATCH /v1/stores/{storeId}` with a UUID that no store has
- **THEN** the response status is 404 with the code `store-not-found`

#### Scenario: Renaming to another store's name is a conflict
- **WHEN** stores named Acme and Globex are stored and an admin renames Globex to Acme
- **THEN** the response status is 409 with the code `store-name-already-used`

### Requirement: Read a store over HTTP
`GET /v1/stores/{storeId}` SHALL answer 200 with the store whose identifier is `storeId`, under the find rule of the store capability. An identifier that no store has, or that is not a UUID, SHALL be 404 with the code `store-not-found`.

#### Scenario: A stored store is read
- **WHEN** a member sends `GET /v1/stores/{storeId}` with the identifier of the store named Acme
- **THEN** the response status is 200 and the body is that store

#### Scenario: An unknown store is not found
- **WHEN** a member sends `GET /v1/stores/{storeId}` with a UUID that no store has
- **THEN** the response status is 404 with the code `store-not-found`

#### Scenario: A malformed identifier is not found
- **WHEN** a member sends `GET /v1/stores/not-a-uuid`
- **THEN** the response status is 404 with the code `store-not-found`

### Requirement: Store failure codes
The invalid-store failure SHALL be 422 with the code `invalid-store`. The name-already-used failure SHALL be 409 with the code `store-name-already-used`. The missing-store failure SHALL be 404 with the code `store-not-found`. All three follow the failure response rule.

#### Scenario: A missing store carries its code
- **WHEN** a caller receives a failure with the code `store-not-found`
- **THEN** the response status is 404

### Requirement: Store operations count no attempts
The store operations SHALL count no attempt and SHALL NOT depend on the attempt counts. They SHALL depend on the access token store and on the store service, and SHALL be 503 with the code `service-unavailable` when the access token store cannot be read.

#### Scenario: A read works while attempts are limited
- **WHEN** the caller's client address is over the sign-in limit and a member reads a store with a live access token
- **THEN** the response status is 200

#### Scenario: A token store outage fails closed
- **WHEN** the token store is unavailable and an admin sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no store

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
