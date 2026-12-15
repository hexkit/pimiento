# Spec Delta

## MODIFIED Requirements

### Requirement: Operations
The HTTP API SHALL offer exactly these ten user operations: `POST` on `/v1/users/password`, `/v1/users/oauth`, `/v1/authentications/password`, `/v1/authentications/oauth`, `/v1/email-verifications`, `/v1/email-verification-requests`, `/v1/password-resets`, and `/v1/password-reset-requests`; `DELETE /v1/authentications/current`; and `GET /v1/users/me`. It SHALL NOT offer a find of another user or a link operation, and SHALL set a password only from a reset token.

#### Scenario: Sign-up and sign-in are the only user operations
- **WHEN** a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201
- **AND** the API has no route that finds another user, links an identity, or sets a password without a reset token

#### Scenario: No operation verifies through a GET
- **WHEN** a caller sends `GET /v1/email-verifications?token=` followed by a live token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the email is not verified

#### Scenario: No operation resets through a GET
- **WHEN** a caller sends `GET /v1/password-resets?token=` followed by a live reset token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the stored password is unchanged

### Requirement: OpenAPI document
The HTTP API SHALL serve its OpenAPI 3.1 document at `GET /docs/spec` and an interactive reference for it at `GET /docs`. The document SHALL describe each operation, its request schema, each response, and a bearer security scheme that each operation needing an access token names. It SHALL state that the API never creates an admin.

#### Scenario: The OpenAPI document describes the operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the response is an OpenAPI 3.1 document with the ten user operations
- **AND** no request schema in it has a `roles` property
- **AND** each request schema forbids properties it does not name

#### Scenario: The document names the bearer scheme
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** `components.securitySchemes` has an HTTP `bearer` scheme
- **AND** `DELETE /v1/authentications/current` and `GET /v1/users/me` require it
- **AND** sign-up, sign-in, email verification, and password reset do not

### Requirement: Unknown paths and methods
Any path that is not an operation path SHALL be a not-found failure. A method that the operation path does not offer, other than `OPTIONS`, SHALL be a method-not-allowed failure whose `Allow` header names the methods that path offers.

#### Scenario: An unknown path is not found
- **WHEN** a caller sends `POST /v1/users`
- **THEN** the response status is 404 with the code `not-found`

#### Scenario: Another method is not allowed
- **WHEN** a caller sends `GET /v1/users/password`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `Allow` header is `POST`

#### Scenario: A sign-out path names its method
- **WHEN** a caller sends `POST /v1/authentications/current`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `Allow` header is `DELETE`

### Requirement: Request shape
A request to an operation with a JSON body SHALL carry `Content-Type: application/json`, optionally with a `charset=utf-8` parameter, a body of at most 16384 bytes, and no query string. That body SHALL be a JSON object with exactly the fields the operation names, each a string. A nonce SHALL be 22 through 255 base64url characters. The HTTP API SHALL reject any other request before it counts an attempt, uses a nonce, or stores anything.

#### Scenario: Another content type is rejected
- **WHEN** a caller sends `POST /v1/users/password` with `Content-Type: application/x-www-form-urlencoded`
- **THEN** the response status is 415 with the code `unsupported-media-type`
- **AND** the system stores no user

#### Scenario: A large body is rejected
- **WHEN** a caller sends `POST /v1/users/password` with a body of 16385 bytes
- **THEN** the response status is 413 with the code `payload-too-large`
- **AND** the system stores no user

#### Scenario: Malformed JSON is rejected
- **WHEN** a caller sends `POST /v1/authentications/password` with the body `{"email":`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A body that is not an object is rejected
- **WHEN** a caller sends `POST /v1/authentications/password` with the body `["jsmith@example.com","correct-horse"]`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A missing field is rejected
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com` and no password
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user

#### Scenario: A field that is not a string is rejected
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com` and password `12345678` as a JSON number
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user

#### Scenario: An unknown field is rejected
- **WHEN** a caller sends `POST /v1/authentications/password` with email, password, and `rememberMe` `true`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A short nonce is rejected
- **WHEN** a caller sends `POST /v1/authentications/oauth` with a nonce of 21 base64url characters
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system requests no provider document

#### Scenario: A nonce outside the base64url alphabet is rejected
- **WHEN** a caller sends `POST /v1/authentications/oauth` with a nonce of 32 characters that contains `+`
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: A token in the query string is rejected
- **WHEN** a caller sends `POST /v1/email-verifications?token=abc` with a valid body
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the email is not verified

### Requirement: Sign in with a password
`POST /v1/authentications/password` SHALL return an authentication under the password authentication rule and the access token issue rule. An unknown email, a wrong password, and a user with no password SHALL each be the same 401 response with the code `authentication-failed`. A matching password for an unverified email SHALL be 403 with the code `email-not-verified`. The HTTP API SHALL NOT set a cookie.

#### Scenario: A matching password returns the user
- **WHEN** a stored user has the verified email `jsmith@example.com` and password `correct-horse` and a caller sends `POST /v1/authentications/password` with those values
- **THEN** the response status is 200 and the body is an authentication whose `user` is that user
- **AND** the response has no `Set-Cookie` header

#### Scenario: Refused sign-ins are indistinguishable
- **WHEN** a caller signs in with an email that is not stored, a caller signs in with a stored email and another password, and a caller signs in with the email of a user who has no password
- **THEN** each response status is 401 with the code `authentication-failed`
- **AND** the three response bodies are identical
- **AND** none of them carries an access token

#### Scenario: An unverified email is refused after the password matches
- **WHEN** a stored user has the unverified email `jsmith@example.com` and password `correct-horse` and a caller sends `POST /v1/authentications/password` with those values
- **THEN** the response status is 403 with the code `email-not-verified`

#### Scenario: An unverified email with a wrong password looks like any wrong password
- **WHEN** a stored user has the unverified email `jsmith@example.com` and a caller sends `POST /v1/authentications/password` with that email and another password
- **THEN** the response status is 401 with the code `authentication-failed`

### Requirement: Sign in with an ID token
`POST /v1/authentications/oauth` SHALL return an authentication under the linked-identity and first-sign-in rules of the user capability and the access token issue rule, after the nonce rule passes. A refused sign-in SHALL be 401 with the code `authentication-failed`. A linked user whose email is not verified SHALL be 403 with the code `email-not-verified`. The HTTP API SHALL NOT create a user from a sign-in.

#### Scenario: A linked identity returns the user
- **WHEN** a user with a verified email is linked to the token issuer and subject and a caller sends `POST /v1/authentications/oauth` with that token and its nonce
- **THEN** the response status is 200 and the body is an authentication whose `user` is that user

#### Scenario: A new identity with no user is refused
- **WHEN** no user has the token email and no identity has the token issuer and subject
- **THEN** the response status is 401 with the code `authentication-failed`
- **AND** the system stores no user

#### Scenario: A new identity for an unverified user is refused
- **WHEN** a user with the unverified email `jsmith@example.com` has no identity and a caller sends `POST /v1/authentications/oauth` with a new subject whose verified email is `jsmith@example.com`, and its nonce
- **THEN** the response status is 401 with the code `authentication-failed`
- **AND** the system stores no identity

### Requirement: Attempt store outage
The attempt counts SHALL be shared by every running instance. When the shared store for counts cannot be read or written, every operation that counts attempts SHALL be 503 with the code `service-unavailable`, SHALL store nothing, and SHALL not use a nonce. No instance SHALL count on its own.

#### Scenario: An unavailable store fails closed
- **WHEN** the shared store for counts is unavailable and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no user

#### Scenario: Counts are shared across instances
- **WHEN** one client address has sent 10 sign-up requests within an hour, spread over two instances, and sends another to either instance
- **THEN** the response status is 429

### Requirement: Cross-origin preflight
For an allowed origin, a preflight SHALL be 204 with `Access-Control-Allow-Origin` set to that origin, `Access-Control-Allow-Methods` the methods the operation path offers, `Access-Control-Allow-Headers` `Authorization, Content-Type`, `Access-Control-Max-Age` `600`, and `Vary: Origin`.

#### Scenario: An allowed origin passes the preflight
- **WHEN** the allow list is `https://app.example.com` and a browser sends a preflight from `https://app.example.com` for `POST /v1/users/password`
- **THEN** the response status is 204
- **AND** `Access-Control-Allow-Origin` is `https://app.example.com`
- **AND** `Access-Control-Allow-Methods` is `POST`

#### Scenario: The preflight names the methods of its path
- **WHEN** the allow list is `https://app.example.com` and a browser sends a preflight from `https://app.example.com` for `DELETE /v1/authentications/current`
- **THEN** `Access-Control-Allow-Methods` is `DELETE`
- **AND** `Access-Control-Allow-Headers` is `Authorization, Content-Type`

#### Scenario: Another origin gets no allow header
- **WHEN** the allow list is `https://app.example.com` and a browser sends a preflight from `https://evil.example`
- **THEN** the response has no `Access-Control-Allow-Origin` header

### Requirement: Forwarded client address
A request that carries `Pimiento-Client-Address` SHALL be counted under that address only when it also carries one of the configured forwarding secrets in `Pimiento-Forwarding-Secret` and the value is an IP address. Any other request with that header SHALL be refused with 400 `invalid-request` before the operation runs.

#### Scenario: A caller with a forwarding secret names the client address
- **WHEN** forwarding secrets are configured, the connection address is `10.0.0.2`, and the request carries `Pimiento-Client-Address: 203.0.113.7` and one of them in `Pimiento-Forwarding-Secret`
- **THEN** the client address is `203.0.113.7`

#### Scenario: A forwarded address without the secret is refused
- **WHEN** forwarding secrets are configured and the request carries `Pimiento-Client-Address: 203.0.113.7` with another value in `Pimiento-Forwarding-Secret`
- **THEN** the response status is 400 with code `invalid-request`
- **AND** no attempt is counted

#### Scenario: A forwarded address is refused when no secret is configured
- **WHEN** no forwarding secrets are configured and the request carries `Pimiento-Client-Address`
- **THEN** the response status is 400 with code `invalid-request`

#### Scenario: A forwarded value that is not an IP address is refused
- **WHEN** the request carries a configured forwarding secret and `Pimiento-Client-Address: shopper.example.com`
- **THEN** the response status is 400 with code `invalid-request`

#### Scenario: An operation without a body checks the forwarded address too
- **WHEN** forwarding secrets are configured and a caller sends `GET /v1/users/me` with a live access token and `Pimiento-Client-Address: 203.0.113.7` with another value in `Pimiento-Forwarding-Secret`
- **THEN** the response status is 400 with code `invalid-request`

#### Scenario: Browsers cannot send the forwarding headers
- **WHEN** a browser on an allowed origin sends a preflight asking for `pimiento-client-address`
- **THEN** `Access-Control-Allow-Headers` names only `Authorization` and `Content-Type`

### Requirement: User failures map to codes
The oauth-provider failure SHALL be `invalid-id-token` and the authentication failure `authentication-failed`. The invalid-user, email-already-used, oauth-identity-already-used, email-not-verified, invalid-verification-token, and invalid-password-reset-token failures SHALL each carry the code of the same name. A failure that no requirement of an HTTP API capability maps to a code SHALL be `internal-error`.

#### Scenario: An oauth-provider failure is an invalid ID token
- **WHEN** a caller sends `POST /v1/authentications/oauth` with an expired ID token and its nonce
- **THEN** the response status is 401 with the code `invalid-id-token`

#### Scenario: An expired verification token is an invalid verification token
- **WHEN** a caller sends `POST /v1/email-verifications` with a token issued more than 24 hours ago
- **THEN** the response status is 422 with the code `invalid-verification-token`

#### Scenario: An expired reset token is an invalid password reset token
- **WHEN** a caller sends `POST /v1/password-resets` with a reset token issued more than 1 hour ago and the password `new-secret`
- **THEN** the response status is 422 with the code `invalid-password-reset-token`

#### Scenario: A failure mapped by another requirement keeps its code
- **WHEN** a caller sends `GET /v1/users/me` with a revoked access token
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the code is not `internal-error`

#### Scenario: An unmapped failure is an internal error
- **WHEN** the database is unavailable and a caller sends `GET /v1/users/me` with a live access token
- **THEN** the response status is 500 with the code `internal-error`

## ADDED Requirements

### Requirement: Request shape without a body
A request to an operation without a body SHALL carry no query string, and its body and content type SHALL not be read. The HTTP API SHALL reject a query string with 400 `invalid-request` before it reads an access token or changes anything.

#### Scenario: A query string on an operation without a body is rejected
- **WHEN** a caller sends `GET /v1/users/me?access_token=abc` with a live access token in the `Authorization` header
- **THEN** the response status is 400 with the code `invalid-request`

#### Scenario: An operation without a body ignores its content type
- **WHEN** a caller sends `DELETE /v1/authentications/current` with a live access token and `Content-Type: text/plain`
- **THEN** the response status is 204

### Requirement: Authentication representation
A sign-in success response SHALL be `application/json` with `accessToken`, `expiresAt` as an RFC 3339 UTC date-time, and `user` under the user representation rule. The access token SHALL appear in no other response.

#### Scenario: A sign-in answers with the token and the user
- **WHEN** a caller signs in with a matching password for a verified email
- **THEN** the response body has exactly `accessToken`, `expiresAt`, and `user`
- **AND** `accessToken` has 43 base64url characters
- **AND** `expiresAt` is 7 days after the sign-in

#### Scenario: The current user carries no token
- **WHEN** a caller sends `GET /v1/users/me` with a live access token
- **THEN** the response body does not contain that access token

### Requirement: Bearer authentication
An operation that needs an access token SHALL read it from an `Authorization` header with the scheme `Bearer`, compared without regard to case, followed by one space and the token. A request with no such header, or with a token that the access token rule refuses, SHALL be 401 with the code `authentication-required` and a `WWW-Authenticate: Bearer` header, and SHALL change nothing. The HTTP API SHALL NOT read an access token from a cookie, a query string, or a body.

#### Scenario: A live token authenticates
- **WHEN** a caller sends `GET /v1/users/me` with `Authorization: Bearer` followed by a live access token
- **THEN** the response status is 200

#### Scenario: The scheme ignores case
- **WHEN** a caller sends `GET /v1/users/me` with `Authorization: bearer` followed by a live access token
- **THEN** the response status is 200

#### Scenario: A missing header is refused
- **WHEN** a caller sends `GET /v1/users/me` with no `Authorization` header
- **THEN** the response status is 401 with the code `authentication-required`
- **AND** the `WWW-Authenticate` header is `Bearer`

#### Scenario: Another scheme is refused
- **WHEN** a caller sends `GET /v1/users/me` with `Authorization: Basic anNtaXRoOmNvcnJlY3QtaG9yc2U=`
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: An expired token is refused
- **WHEN** a caller sends `GET /v1/users/me` with a token issued 7 days and 1 second ago
- **THEN** the response status is 401 with the code `authentication-required`

#### Scenario: Refused tokens are indistinguishable
- **WHEN** a caller sends `GET /v1/users/me` once with a malformed token, once with an unknown token, once with an expired token, and once with a revoked token
- **THEN** each response status is 401 with the code `authentication-required`
- **AND** the four response bodies are identical

### Requirement: Role check
An operation that needs a role SHALL be 403 with the code `forbidden` for a caller whose access token is live and whose user lacks that role, and SHALL change nothing. The role SHALL come only from the stored user behind the token.

#### Scenario: A member is forbidden from an admin operation
- **WHEN** a member with a live access token calls an operation that needs the admin role
- **THEN** the response status is 403 with the code `forbidden`

#### Scenario: A role header grants nothing
- **WHEN** a member with a live access token calls an operation that needs the admin role and sends `X-Roles: admin`
- **THEN** the response status is 403 with the code `forbidden`

### Requirement: Sign out over HTTP
`DELETE /v1/authentications/current` SHALL sign out under the sign-out rule of the access-token capability and answer 204 with no body. It counts no attempt.

#### Scenario: Sign-out ends the presented token
- **WHEN** a caller sends `DELETE /v1/authentications/current` with a live access token
- **THEN** the response status is 204 with no body
- **AND** `GET /v1/users/me` with that token then answers 401 with the code `authentication-required`

#### Scenario: Sign-out with a revoked token is refused
- **WHEN** a caller sends `DELETE /v1/authentications/current` twice with the same token
- **THEN** the second response status is 401 with the code `authentication-required`

### Requirement: Current user over HTTP
`GET /v1/users/me` SHALL answer 200 with the user behind the presented access token, as stored now, under the user representation rule. It counts no attempt.

#### Scenario: The current user is read again on each request
- **WHEN** a user signed in, an internal caller then linked an OpenID identity to that user, and the user sends `GET /v1/users/me` with the same token
- **THEN** the response status is 200
- **AND** the returned `oauthIdentities` include that identity

### Requirement: Access failure codes
The invalid-access-token failure SHALL be 401 with the code `authentication-required`. The forbidden failure SHALL be 403 with the code `forbidden`. The token-store-unavailable failure SHALL be 503 with the code `service-unavailable`. All three follow the failure response rule.

#### Scenario: A forbidden caller carries its code
- **WHEN** a caller receives a failure with the code `forbidden`
- **THEN** the response status is 403

#### Scenario: An unavailable token store fails closed
- **WHEN** the token store is unavailable and a caller sends `GET /v1/users/me` with a token issued before the outage
- **THEN** the response status is 503 with the code `service-unavailable`
