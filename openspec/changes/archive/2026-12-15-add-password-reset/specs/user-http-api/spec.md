# Spec Delta

## MODIFIED Requirements

### Requirement: Operations
The HTTP API SHALL offer exactly eight operations, each a `POST` with a JSON body: sign-up at `/v1/users/password` and `/v1/users/oauth`, answering 201 with the created user; sign-in at `/v1/authentications/password` and `/v1/authentications/oauth`, answering 200 with the user; `/v1/email-verifications` and `/v1/email-verification-requests`; and `/v1/password-resets` and `/v1/password-reset-requests`. It SHALL NOT offer find or link operations, and SHALL set a password only from a reset token.

#### Scenario: Sign-up and sign-in are the only user operations
- **WHEN** a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201
- **AND** the API has no route that finds a user, links an identity, or sets a password without a reset token

#### Scenario: No operation verifies through a GET
- **WHEN** a caller sends `GET /v1/email-verifications?token=` followed by a live token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the email is not verified

#### Scenario: No operation resets through a GET
- **WHEN** a caller sends `GET /v1/password-resets?token=` followed by a live reset token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the stored password is unchanged

### Requirement: OpenAPI document
The HTTP API SHALL serve its OpenAPI 3.1 document at `GET /docs/spec` and an interactive reference for it at `GET /docs`. The document SHALL describe each operation, its request schema, and each response, and SHALL state that the API never creates an admin.

#### Scenario: The OpenAPI document describes the operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the response is an OpenAPI 3.1 document with the eight operations
- **AND** no request schema in it has a `roles` property
- **AND** each request schema forbids properties it does not name

### Requirement: User representation
A success response that carries a user SHALL be `application/json` with the user's `id`, `email`, `roles`, `passwordSet`, `emailVerified`, and `oauthIdentities`, each identity as its `issuer` and `subject`. It SHALL NOT include the password, the password hash, an ID token, a nonce, a verification token, a reset token, a created time, or an updated time.

#### Scenario: A created user is returned without secrets
- **WHEN** a caller sends `POST /v1/users/password` with email `JSmith@Example.com` and password `correct-horse`
- **THEN** the response body is the new identifier, email `jsmith@example.com`, roles `["member"]`, `passwordSet` `true`, `emailVerified` `false`, and `oauthIdentities` `[]`
- **AND** the response body does not contain `correct-horse`

### Requirement: User failures map to codes
Each user failure SHALL carry this code: invalid-user `invalid-user`, email-already-used `email-already-used`, oauth-identity-already-used `oauth-identity-already-used`, oauth-provider `invalid-id-token`, authentication `authentication-failed`, email-not-verified `email-not-verified`, invalid-verification-token `invalid-verification-token`, and invalid-password-reset-token `invalid-password-reset-token`. Any other failure SHALL be `internal-error`.

#### Scenario: An oauth-provider failure is an invalid ID token
- **WHEN** a caller sends `POST /v1/authentications/oauth` with an expired ID token and its nonce
- **THEN** the response status is 401 with the code `invalid-id-token`

#### Scenario: An expired verification token is an invalid verification token
- **WHEN** a caller sends `POST /v1/email-verifications` with a token issued more than 24 hours ago
- **THEN** the response status is 422 with the code `invalid-verification-token`

#### Scenario: An expired reset token is an invalid password reset token
- **WHEN** a caller sends `POST /v1/password-resets` with a reset token issued more than 1 hour ago and the password `new-secret`
- **THEN** the response status is 422 with the code `invalid-password-reset-token`

### Requirement: Operation bodies
A sign-up or sign-in password operation's body SHALL be `email` and `password`. An ID token operation's body SHALL be `idToken` and `nonce`. The `/v1/email-verifications` body SHALL be `token`, and the `/v1/email-verification-requests` body SHALL be `email`. The `/v1/password-resets` body SHALL be `token` and `password`, and the `/v1/password-reset-requests` body SHALL be `email`.

#### Scenario: A verification body names only the token
- **WHEN** a caller sends `POST /v1/email-verifications` with `token` and `email`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A reset body needs the password
- **WHEN** a caller sends `POST /v1/password-resets` with only `token`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A reset body names no email
- **WHEN** a caller sends `POST /v1/password-resets` with `token`, `password`, and `email`
- **THEN** the response status is 400 with the code `invalid-request`

## ADDED Requirements

### Requirement: Password reset token shape
A reset token in a request SHALL be exactly 43 characters from the base64url alphabet. Any other token SHALL be rejected under the request shape rule.

#### Scenario: A short reset token is rejected
- **WHEN** a caller sends `POST /v1/password-resets` with a token of 42 base64url characters and the password `new-secret`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the attempt is not counted

#### Scenario: A reset token in the query string is rejected
- **WHEN** a caller sends `POST /v1/password-resets?token=abc` with a valid body
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the stored password is unchanged

### Requirement: Password reset failure code
The invalid-password-reset-token failure SHALL be 422 with the code `invalid-password-reset-token`, and SHALL follow the failure response rule.

#### Scenario: A used reset token carries its code
- **WHEN** a caller receives a failure with the code `invalid-password-reset-token`
- **THEN** the response status is 422

### Requirement: Reset a password over HTTP
`POST /v1/password-resets` SHALL reset a password under the reset rules of the user capability and answer 204 with no body. It SHALL NOT return the user, sign the user in, or issue a session, a cookie, or a token. A password that breaks the password rules SHALL be 422 with the code `invalid-user`.

#### Scenario: A live token resets the password
- **WHEN** a caller sends `POST /v1/password-resets` with the token from a reset mail for `jsmith@example.com` and the password `new-secret`
- **THEN** the response status is 204 with no body
- **AND** `POST /v1/authentications/password` with `jsmith@example.com` and `new-secret` then answers 200

#### Scenario: A reset unlocks an unverified account
- **WHEN** `jsmith@example.com` signed up with a password and is not verified, and a caller sends `POST /v1/password-resets` with the token from a reset mail for it and the password `new-secret`
- **THEN** the response status is 204
- **AND** `POST /v1/authentications/password` with `jsmith@example.com` and `new-secret` then answers 200 with `emailVerified` `true`

#### Scenario: A short password is an invalid user
- **WHEN** a caller sends `POST /v1/password-resets` with a live reset token and a password of 7 code points
- **THEN** the response status is 422 with the code `invalid-user`

#### Scenario: A used reset token is refused
- **WHEN** a caller sends `POST /v1/password-resets` twice with the same token and valid passwords
- **THEN** the second response status is 422 with the code `invalid-password-reset-token`

### Requirement: Request a password reset over HTTP
`POST /v1/password-reset-requests` SHALL request a password reset under the request rule of the user capability and answer 202 with no body, whether or not the email belongs to a user. A malformed email SHALL also be 202 and send nothing.

#### Scenario: A stored user receives a reset mail
- **WHEN** a user has the email `jsmith@example.com` and a caller sends `POST /v1/password-reset-requests` with that email
- **THEN** the response status is 202 with no body
- **AND** the system sends one reset mail to `jsmith@example.com`

#### Scenario: Every reset request gets the same answer
- **WHEN** a caller sends `POST /v1/password-reset-requests` with a verified email, an unverified email, an unknown email, and `not-an-email`
- **THEN** each response status is 202
- **AND** the four response bodies are identical

#### Scenario: A reset request succeeds when the mail server is down
- **WHEN** the mail server is unavailable and a caller sends `POST /v1/password-reset-requests` with a stored email
- **THEN** the response status is 202

### Requirement: Password reset attempt limits
`POST /v1/password-resets` SHALL allow 30 requests per client address per hour. `POST /v1/password-reset-requests` SHALL allow 10 requests per client address per hour, and 3 requests per email, under the email rule's normalization, per hour from any address. These limits follow the attempt limit rules and share none of their counts with sign-up, sign-in, or email verification.

#### Scenario: The fourth reset request for one email in an hour is refused
- **WHEN** 3 reset requests for `jsmith@example.com` arrived within the current hour from different client addresses and a caller sends another for `JSmith@Example.com`
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system sends no mail

#### Scenario: The thirty-first reset from an address is refused
- **WHEN** a client address has sent 30 reset requests within the current hour and sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the stored password is unchanged

#### Scenario: Reset requests do not use the verification count
- **WHEN** 3 verification mail requests for `jsmith@example.com` arrived within the current hour and a caller sends `POST /v1/password-reset-requests` for it
- **THEN** the response status is 202
- **AND** the system sends one reset mail to `jsmith@example.com`
