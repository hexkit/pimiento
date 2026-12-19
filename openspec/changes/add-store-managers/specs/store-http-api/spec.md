# Spec Delta

## MODIFIED Requirements

### Requirement: Store operations
The HTTP API SHALL offer exactly six store operations, each needing an access token: the three store manager operations, and three on stores: `POST /v1/stores` with a JSON body creates a store, `PATCH /v1/stores/{storeId}` with a JSON body renames one, and `GET /v1/stores/{storeId}` without a body reads one. It SHALL NOT offer an operation that deletes a store or lists stores.

#### Scenario: Delete is not offered
- **WHEN** an admin with a live access token sends `DELETE /v1/stores/{storeId}` for a stored store
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `GET, PATCH`
- **AND** the store is still stored

#### Scenario: Listing is not offered
- **WHEN** a member with a live access token sends `GET /v1/stores`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `POST`

#### Scenario: Adding managers in bulk is not offered
- **WHEN** an admin with a live access token sends `POST /v1/stores/{storeId}/managers`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `GET`

#### Scenario: The OpenAPI document describes the store operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the document has the six store operations under the `stores` tag
- **AND** each of them requires the bearer scheme

## ADDED Requirements

### Requirement: Store manager operations
The HTTP API SHALL offer three store manager operations, each without a body: `GET /v1/stores/{storeId}/managers` lists the managers of a store, `PUT /v1/stores/{storeId}/managers/{userId}` adds a manager, and `DELETE /v1/stores/{storeId}/managers/{userId}` removes one.

#### Scenario: The manager operations are under the store path
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the document has `GET /v1/stores/{storeId}/managers`, `PUT /v1/stores/{storeId}/managers/{userId}`, and `DELETE /v1/stores/{storeId}/managers/{userId}`

### Requirement: Store manager access
Every store manager operation SHALL authenticate the caller under the bearer authentication rule and SHALL need the admin role, under the role check rule, before it calls the store service.

#### Scenario: An anonymous list is refused
- **WHEN** a caller sends `GET /v1/stores/{storeId}/managers` with no `authorization` header
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: A member cannot list managers
- **WHEN** a user with only the role member sends `GET /v1/stores/{storeId}/managers` with a live access token
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the store service receives no call

#### Scenario: A member cannot add a manager
- **WHEN** a user with only the role member sends `PUT /v1/stores/{storeId}/managers/{userId}` naming themselves
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the store lists no new manager

### Requirement: Store manager representation
`GET /v1/stores/{storeId}/managers` SHALL answer 200 with `application/json` holding exactly `managers`, an array, in the order of the list store managers rule, of objects with exactly `userId`. `PUT` and `DELETE` on a manager SHALL answer 204 without a body.

#### Scenario: An admin lists managers
- **WHEN** user U manages store A and an admin sends `GET /v1/stores/{storeId}/managers` for store A
- **THEN** the response status is 200
- **AND** the body is exactly `{"managers":[{"userId":"<user U's identifier>"}]}`

#### Scenario: An admin adds a manager
- **WHEN** an admin sends `PUT /v1/stores/{storeId}/managers/{userId}` for store A and a stored user U
- **THEN** the response status is 204
- **AND** store A lists user U

#### Scenario: Adding again answers the same
- **WHEN** user U manages store A and an admin sends `PUT /v1/stores/{storeId}/managers/{userId}` for them again
- **THEN** the response status is 204

#### Scenario: An admin removes a manager
- **WHEN** user U manages store A and an admin sends `DELETE /v1/stores/{storeId}/managers/{userId}` for them
- **THEN** the response status is 204
- **AND** store A no longer lists user U

#### Scenario: A body on add is refused
- **WHEN** an admin sends `PUT /v1/stores/{storeId}/managers/{userId}` with a JSON body
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the store lists no new manager

### Requirement: Store manager failure codes
The missing-store failure SHALL be 404 with the code `store-not-found`. The user-not-found failure SHALL be 404 with the code `user-not-found`. The user-directory-unavailable failure SHALL be 503 with the code `service-unavailable`. All three follow the failure response rule, and the store manager operations follow the store service outage rule.

#### Scenario: An unknown store is not found
- **WHEN** an admin sends `GET /v1/stores/{storeId}/managers` with a UUID that no store has
- **THEN** the response status is 404 with the code `store-not-found`

#### Scenario: An unknown user is not found
- **WHEN** an admin sends `PUT /v1/stores/{storeId}/managers/{userId}` for store A with a UUID that no user has
- **THEN** the response status is 404 with the code `user-not-found`

#### Scenario: A malformed user identifier is not found
- **WHEN** an admin sends `PUT /v1/stores/{storeId}/managers/not-a-uuid` for store A
- **THEN** the response status is 404 with the code `user-not-found`

#### Scenario: Auth being down is unavailable
- **WHEN** auth cannot be reached and an admin adds a user the store application has not referenced
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** store A lists no new manager
