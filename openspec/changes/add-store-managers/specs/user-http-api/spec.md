# Spec Delta

## MODIFIED Requirements

### Requirement: Operations
The HTTP API SHALL offer exactly these twelve user operations: `POST` on `/v1/users/password`, `/v1/users/oauth`, `/v1/authentications/password`, `/v1/authentications/oauth`, `/v1/email-verifications`, `/v1/email-verification-requests`, `/v1/password-resets`, and `/v1/password-reset-requests`; `DELETE /v1/authentications/current`; `GET /v1/users/me`; `GET /v1/users`; and `DELETE /v1/users/{userId}`. It SHALL NOT offer a link operation, and SHALL set a password only from a reset token.

#### Scenario: Sign-up and sign-in are the only user operations
- **WHEN** a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201
- **AND** the API has no route that links an identity or sets a password without a reset token

#### Scenario: No operation verifies through a GET
- **WHEN** a caller sends `GET /v1/email-verifications?token=` followed by a live token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the email is not verified

#### Scenario: No operation resets through a GET
- **WHEN** a caller sends `GET /v1/password-resets?token=` followed by a live reset token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the stored password is unchanged

#### Scenario: A user is not read by identifier
- **WHEN** an admin with a live access token sends `GET /v1/users/{userId}` for a stored user
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `DELETE`

### Requirement: OpenAPI document
The HTTP API SHALL serve its OpenAPI 3.1 document at `GET /docs/spec` and an interactive reference for it at `GET /docs`. The document SHALL describe each operation, its request schema, each response, and a bearer security scheme that each operation needing an access token names. It SHALL state that the API never creates an admin.

#### Scenario: The OpenAPI document describes the operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the response is an OpenAPI 3.1 document with the twelve user operations
- **AND** no request schema in it has a `roles` property
- **AND** each request schema forbids properties it does not name

#### Scenario: The document names the bearer scheme
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** `components.securitySchemes` has an HTTP `bearer` scheme
- **AND** `DELETE /v1/authentications/current`, `GET /v1/users/me`, `GET /v1/users`, and `DELETE /v1/users/{userId}` require it
- **AND** sign-up, sign-in, email verification, and password reset do not

### Requirement: Unknown paths and methods
Any path that is not an operation path SHALL be a not-found failure. A method that the operation path does not offer, other than `OPTIONS`, SHALL be a method-not-allowed failure whose `allow` header names the methods that path offers.

#### Scenario: An unknown path is not found
- **WHEN** a caller sends `POST /v1/accounts`
- **THEN** the response status is 404 with the code `not-found`

#### Scenario: Another method is not allowed
- **WHEN** a caller sends `GET /v1/users/password`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `POST`

#### Scenario: A sign-out path names its method
- **WHEN** a caller sends `POST /v1/authentications/current`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `DELETE`

#### Scenario: The user collection names its method
- **WHEN** a caller sends `POST /v1/users`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `allow` header is `GET`

### Requirement: Operations go through the auth service
Every operation of the HTTP API SHALL check a bearer token, sign a user up or in, verify an email, reset a password, search users, or delete a user only by calling the internal auth service, and SHALL send it the client address the client address requirement resolves. Of the auth service's user management operations, the HTTP API SHALL call only `Search` and `DeleteMany`, and never one that creates a user, sets a password, or links an identity.

#### Scenario: The auth service counts the forwarded address
- **WHEN** a trusted server sends `POST /v1/authentications/password` naming the client address `198.51.100.1` with an accepted forwarding secret
- **THEN** the auth service receives the client address `198.51.100.1`

#### Scenario: A user deletion goes through DeleteMany
- **WHEN** an admin sends `DELETE /v1/users/{userId}` for a stored user
- **THEN** the auth service receives one `DeleteMany` call with that one identifier

## ADDED Requirements

### Requirement: Delete a user over HTTP
`DELETE /v1/users/{userId}` without a body SHALL delete one user under the delete users rule of the user capability, naming it by the path identifier, and answer 204 with no body. It SHALL first search the auth service for that identifier, and when no user has it, or it is not a UUID, answer 404 with the code `user-not-found` without sending a delete. Auth announces the deletion under the user events rules. It counts no attempt.

#### Scenario: An admin deletes a user
- **WHEN** an admin sends `DELETE /v1/users/{userId}` with a live access token for stored user U
- **THEN** the response status is 204 with no body
- **AND** user U is no longer stored
- **AND** the `users.events` exchange receives one `auth.users.deleted` message whose `ids` is user U's identifier

#### Scenario: A deleted user's session ends
- **WHEN** an admin deletes user U and user U then sends `GET /v1/users/me` with a token issued before
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: Deleting twice is not found the second time
- **WHEN** an admin sends `DELETE /v1/users/{userId}` twice for stored user U
- **THEN** the first response status is 204
- **AND** the second response status is 404 with the code `user-not-found`
- **AND** the exchange receives one `auth.users.deleted` message

#### Scenario: An unknown user is not found
- **WHEN** an admin sends `DELETE /v1/users/{userId}` with a UUID that no user has
- **THEN** the response status is 404 with the code `user-not-found`

#### Scenario: A malformed identifier is not found
- **WHEN** an admin sends `DELETE /v1/users/not-a-uuid`
- **THEN** the response status is 404 with the code `user-not-found`
- **AND** the auth service receives no `DeleteMany` call

#### Scenario: A body is refused
- **WHEN** an admin sends `DELETE /v1/users/{userId}` with a JSON body
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the user is still stored

### Requirement: User deletion access
`DELETE /v1/users/{userId}` SHALL authenticate the caller under the bearer authentication rule and SHALL need the admin role, under the role check rule, before it calls the auth service to delete. An admin SHALL NOT delete their own user over HTTP: naming the caller's own identifier SHALL be 409 with the code `cannot-delete-current-user`, and SHALL delete nothing.

#### Scenario: An anonymous delete is refused
- **WHEN** a caller sends `DELETE /v1/users/{userId}` with no `authorization` header
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the user is still stored

#### Scenario: A member cannot delete a user
- **WHEN** a user with only the role member sends `DELETE /v1/users/{userId}` for another stored user
- **THEN** the response status is 403 with the code `forbidden`
- **AND** the auth service receives no delete

#### Scenario: A member cannot delete themselves
- **WHEN** a user with only the role member sends `DELETE /v1/users/{userId}` with their own identifier
- **THEN** the response status is 403 with the code `forbidden`

#### Scenario: An admin cannot delete themselves
- **WHEN** an admin sends `DELETE /v1/users/{userId}` with their own identifier, in any letter case
- **THEN** the response status is 409 with the code `cannot-delete-current-user`
- **AND** the auth service receives no delete

#### Scenario: An admin deletes another admin
- **WHEN** an admin sends `DELETE /v1/users/{userId}` for another admin
- **THEN** the response status is 204

### Requirement: User deletion failure codes
`user-not-found` SHALL be 404 and `cannot-delete-current-user` SHALL be 409, both under the failure response rule. A deletion SHALL follow the auth service outage and time limit rules: an unreachable or slow auth service is 503 with the code `service-unavailable`.

#### Scenario: An unreachable auth service is unavailable
- **WHEN** the auth service is not running and an admin sends `DELETE /v1/users/{userId}` with a live access token
- **THEN** the response status is 503 with the code `service-unavailable`
