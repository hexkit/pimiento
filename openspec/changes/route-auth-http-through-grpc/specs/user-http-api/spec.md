# Spec Delta

## ADDED Requirements

### Requirement: Operations go through the auth service
Every operation of the HTTP API SHALL check a bearer token, sign a user up or in, verify an email, or reset a password only by calling the internal auth service, and SHALL send it the client address the client address requirement resolves. The HTTP API SHALL NOT call the auth service's user management operations.

#### Scenario: The auth service counts the forwarded address
- **WHEN** a trusted server sends `POST /v1/authentications/password` naming the client address `198.51.100.1` with an accepted forwarding secret
- **THEN** the auth service receives the client address `198.51.100.1`

### Requirement: Named auth failures keep their codes
Each auth failure the auth service names SHALL carry the code the user failure and access failure requirements give it, with `Retry-After` for `too-many-attempts` and `WWW-Authenticate: Bearer` for `authentication-required`.

#### Scenario: A named attempt limit keeps its wait
- **WHEN** a caller sends `POST /v1/users/password` and the auth service answers an attempt limit with a 91 second delay
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the response has `Retry-After: 91`

#### Scenario: A revoked token keeps its challenge
- **WHEN** a caller sends `GET /v1/users/me` and the auth service answers that the token is invalid
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the response has `WWW-Authenticate: Bearer`

### Requirement: Auth service outage
When the auth service cannot be reached or does not answer in time, every operation that calls it, the store operations included, SHALL be 503 with the code `service-unavailable`. An auth service failure that names no failure SHALL be 500 with the code `internal-error`. Neither response SHALL include the auth service's message.

#### Scenario: An unreachable auth service is unavailable
- **WHEN** the auth service is not running and a caller sends `POST /v1/authentications/password` with a valid body
- **THEN** the response status is 503 with the code `service-unavailable`

#### Scenario: A store operation needs the auth service
- **WHEN** the auth service is not running and an admin sends `POST /v1/stores` with the name Acme
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no store

#### Scenario: An auth database outage is internal
- **WHEN** the auth database cannot be reached and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 500 with the code `internal-error`

### Requirement: Auth service time limits
The HTTP API SHALL wait 20 seconds for sign-up and sign-in with an ID token, so that a provider request that times out still answers `invalid-id-token`, and 5 seconds for every other auth call.

#### Scenario: A slow provider is still an invalid ID token
- **WHEN** a caller sends `POST /v1/authentications/oauth` and the provider's OpenID configuration does not answer within 5 seconds
- **THEN** the response status is 401 with the code `invalid-id-token`

#### Scenario: A slow auth service is unavailable
- **WHEN** the auth service does not answer a password sign-in within 5 seconds
- **THEN** the response status is 503 with the code `service-unavailable`
