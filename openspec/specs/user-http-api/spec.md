# user-http-api Specification

## Purpose

A public HTTP REST API that lets anonymous callers, such as browsers, sign up as members and sign in with a password or an OpenID provider. The API never creates an admin.

## Requirements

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

### Requirement: Unknown paths and methods
Any other path SHALL be a not-found failure. Any method other than `POST` or `OPTIONS` on an operation path SHALL be a method-not-allowed failure that names `POST` in an `Allow` header.

#### Scenario: An unknown path is not found
- **WHEN** a caller sends `POST /v1/users`
- **THEN** the response status is 404 with the code `not-found`

#### Scenario: Another method is not allowed
- **WHEN** a caller sends `GET /v1/users/password`
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the `Allow` header is `POST`

### Requirement: The HTTP API never creates an admin
Every user the HTTP API creates SHALL have exactly the role member. The HTTP API SHALL take no role from a request body, a query string, a header, or an ID token claim, and SHALL offer no operation that adds a role to a user. A user with the admin role SHALL be created only through the internal gRPC service.

#### Scenario: A password sign-up is a member
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com` and password `correct-horse`
- **THEN** the response status is 201
- **AND** the stored user's roles are member

#### Scenario: An ID token sign-up is a member
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token and its nonce
- **THEN** the response status is 201
- **AND** the stored user's roles are member

#### Scenario: A roles field asking for admin is rejected
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com`, password `correct-horse`, and `roles` `["admin"]`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user

#### Scenario: A roles field asking for member is rejected too
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com`, password `correct-horse`, and `roles` `["member"]`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user

#### Scenario: A roles field on an ID token sign-up is rejected
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token, its nonce, and `roles` `["admin"]`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user
- **AND** the nonce is not used

#### Scenario: A role in the query string is rejected
- **WHEN** a caller sends `POST /v1/users/password?roles=admin` with email `jsmith@example.com` and password `correct-horse`
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the system stores no user

#### Scenario: A role claim in the ID token is ignored
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token that carries a `roles` claim of `["admin"]`, and its nonce
- **THEN** the response status is 201
- **AND** the stored user's roles are member

#### Scenario: An admin created through gRPC signs in over HTTP without a change
- **WHEN** an internal caller created a user with the roles admin and member through the gRPC service, that user verified the email, and signs in through `POST /v1/authentications/password`
- **THEN** the response status is 200
- **AND** the returned roles are admin then member
- **AND** the stored roles are unchanged

#### Scenario: Verifying an email adds no role
- **WHEN** a member verifies the email through `POST /v1/email-verifications`
- **THEN** the stored roles are still member

### Requirement: Request shape
A request to an operation path SHALL carry `Content-Type: application/json`, optionally with a `charset=utf-8` parameter, a body of at most 16384 bytes, and no query string. The body SHALL be a JSON object with exactly the fields the operation names, each a string. A nonce SHALL be 22 through 255 characters from the base64url alphabet (`A`-`Z`, `a`-`z`, `0`-`9`, `-`, `_`). The HTTP API SHALL reject any other request before it counts an attempt, uses a nonce, or stores anything.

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

### Requirement: User representation
A success response that carries a user SHALL be `application/json` with the user's `id`, `email`, `roles`, `passwordSet`, `emailVerified`, and `oauthIdentities`, each identity as its `issuer` and `subject`. It SHALL NOT include the password, the password hash, an ID token, a nonce, a verification token, a reset token, a created time, or an updated time.

#### Scenario: A created user is returned without secrets
- **WHEN** a caller sends `POST /v1/users/password` with email `JSmith@Example.com` and password `correct-horse`
- **THEN** the response body is the new identifier, email `jsmith@example.com`, roles `["member"]`, `passwordSet` `true`, `emailVerified` `false`, and `oauthIdentities` `[]`
- **AND** the response body does not contain `correct-horse`

### Requirement: Sign up with a password
`POST /v1/users/password` SHALL create a member under the user rules for email, password normalization, password length, and email uniqueness, and SHALL send the verification mail under the user rules.

#### Scenario: A sign-up sends the verification mail
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith@example.com` and password `correct-horse`
- **THEN** the response status is 201 with `emailVerified` `false`
- **AND** the system sends one verification mail to `jsmith@example.com`

#### Scenario: A sign-up succeeds when the mail server is down
- **WHEN** the mail server is unavailable and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201 with `emailVerified` `false`

#### Scenario: An invalid email is an invalid user
- **WHEN** a caller sends `POST /v1/users/password` with email `jsmith.example.com` and password `correct-horse`
- **THEN** the response status is 422 with the code `invalid-user`
- **AND** the system stores no user

#### Scenario: A short password is an invalid user
- **WHEN** a caller sends `POST /v1/users/password` with a password of 7 code points
- **THEN** the response status is 422 with the code `invalid-user`
- **AND** the system stores no user

#### Scenario: A used email is a conflict
- **WHEN** a user with email `jsmith@example.com` is stored and a caller sends `POST /v1/users/password` with email `JSmith@Example.com`
- **THEN** the response status is 409 with the code `email-already-used`
- **AND** the stored user remains one user
- **AND** the system sends no mail

### Requirement: Sign up with an ID token
`POST /v1/users/oauth` SHALL create a member from a valid ID token under the user rules for ID tokens, issuers, verified email, email uniqueness, and one identity per issuer and subject, after the nonce rule passes. The created user's email SHALL be verified, and the system SHALL send no verification mail.

#### Scenario: An ID token sign-up is verified
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token whose `email_verified` is boolean true, and its nonce
- **THEN** the response status is 201 with `emailVerified` `true`
- **AND** the system sends no mail

#### Scenario: An unverified email is an invalid user
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token whose `email_verified` is boolean false, and its nonce
- **THEN** the response status is 422 with the code `invalid-user`
- **AND** the system stores no user

#### Scenario: A token the provider rules reject is an invalid ID token
- **WHEN** a caller sends `POST /v1/users/oauth` with an ID token whose signature does not validate
- **THEN** the response status is 401 with the code `invalid-id-token`
- **AND** the system stores no user

#### Scenario: A used identity is a conflict
- **WHEN** an identity for the token issuer and subject is stored and a caller sends `POST /v1/users/oauth` with that token and its nonce
- **THEN** the response status is 409 with the code `oauth-identity-already-used`

### Requirement: Sign in with a password
`POST /v1/authentications/password` SHALL return the user under the password authentication rule. An unknown email, a wrong password, and a user with no password SHALL each be the same 401 response with the code `authentication-failed`. A matching password for an unverified email SHALL be 403 with the code `email-not-verified`. The HTTP API SHALL NOT issue a session, a cookie, or a token.

#### Scenario: A matching password returns the user
- **WHEN** a stored user has the verified email `jsmith@example.com` and password `correct-horse` and a caller sends `POST /v1/authentications/password` with those values
- **THEN** the response status is 200 and the body is that user
- **AND** the response has no `Set-Cookie` header

#### Scenario: Refused sign-ins are indistinguishable
- **WHEN** a caller signs in with an email that is not stored, a caller signs in with a stored email and another password, and a caller signs in with the email of a user who has no password
- **THEN** each response status is 401 with the code `authentication-failed`
- **AND** the three response bodies are identical

#### Scenario: An unverified email is refused after the password matches
- **WHEN** a stored user has the unverified email `jsmith@example.com` and password `correct-horse` and a caller sends `POST /v1/authentications/password` with those values
- **THEN** the response status is 403 with the code `email-not-verified`

#### Scenario: An unverified email with a wrong password looks like any wrong password
- **WHEN** a stored user has the unverified email `jsmith@example.com` and a caller sends `POST /v1/authentications/password` with that email and another password
- **THEN** the response status is 401 with the code `authentication-failed`

### Requirement: Sign in with an ID token
`POST /v1/authentications/oauth` SHALL return the user under the linked-identity and first-sign-in rules of the user capability, after the nonce rule passes. A refused sign-in SHALL be 401 with the code `authentication-failed`. A linked user whose email is not verified SHALL be 403 with the code `email-not-verified`. The HTTP API SHALL NOT create a user from a sign-in.

#### Scenario: A linked identity returns the user
- **WHEN** a user with a verified email is linked to the token issuer and subject and a caller sends `POST /v1/authentications/oauth` with that token and its nonce
- **THEN** the response status is 200 and the body is that user

#### Scenario: A new identity with no user is refused
- **WHEN** no user has the token email and no identity has the token issuer and subject
- **THEN** the response status is 401 with the code `authentication-failed`
- **AND** the system stores no user

#### Scenario: A new identity for an unverified user is refused
- **WHEN** a user with the unverified email `jsmith@example.com` has no identity and a caller sends `POST /v1/authentications/oauth` with a new subject whose verified email is `jsmith@example.com`, and its nonce
- **THEN** the response status is 401 with the code `authentication-failed`
- **AND** the system stores no identity

### Requirement: ID token nonce matches
For both ID token operations, the HTTP API SHALL accept the token only when its `nonce` claim is a string identical to the submitted nonce. A token with no `nonce` claim or a different nonce SHALL be 401 with the code `invalid-id-token`, and the system SHALL store no user and no identity.

#### Scenario: A matching nonce is accepted
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token whose `nonce` is `n-0S6_WzA2Mj4f9Gq1mL3x` and the nonce `n-0S6_WzA2Mj4f9Gq1mL3x`
- **THEN** the response status is 201

#### Scenario: A different nonce is rejected
- **WHEN** a caller sends `POST /v1/authentications/oauth` with a valid ID token whose `nonce` is `n-0S6_WzA2Mj4f9Gq1mL3x` and the nonce `other-0S6_WzA2Mj4f9Gq1`
- **THEN** the response status is 401 with the code `invalid-id-token`
- **AND** the system stores no identity

#### Scenario: A token without a nonce claim is rejected
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token that has no `nonce` claim
- **THEN** the response status is 401 with the code `invalid-id-token`
- **AND** the system stores no user

### Requirement: ID token nonce is single use
The HTTP API SHALL accept a nonce for an issuer once while its record lasts. It SHALL record the nonce as used after the token is valid and the nonce matches, before it creates or signs in a user, and SHALL keep that record until 60 seconds after the expiration time of the token that used it, so no token that expires by then can use the nonce again. A used nonce SHALL be 401 with the code `invalid-id-token`.

#### Scenario: A replayed token is rejected
- **WHEN** a caller signed in with a valid ID token and its nonce and a caller sends the same token and nonce to `POST /v1/authentications/oauth` again before the token expires
- **THEN** the second response status is 401 with the code `invalid-id-token`

#### Scenario: A nonce is used even when sign-up fails afterwards
- **WHEN** a caller sends `POST /v1/users/oauth` with a valid ID token and its nonce and receives 409 `email-already-used`, and then sends the same token and nonce to `POST /v1/authentications/oauth`
- **THEN** the second response status is 401 with the code `invalid-id-token`

#### Scenario: A token rejected before the nonce check leaves the nonce unused
- **WHEN** a caller sends `POST /v1/authentications/oauth` with an ID token whose signature does not validate and that token's nonce
- **THEN** the response status is 401 with the code `invalid-id-token`
- **AND** the nonce is not recorded as used

### Requirement: Signing key refresh outage
When an ID token needs its issuer's signing keys requested again and the shared store cannot tell whether another instance requested them, an ID token operation SHALL be 503 with the code `service-unavailable`, and the system SHALL store nothing.

#### Scenario: An unavailable refresh record fails closed
- **WHEN** the shared store is unavailable and a caller sends `POST /v1/authentications/oauth` with an ID token signed with a key the reused keys do not contain, which are 10 minutes old
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system does not request the signing keys

### Requirement: Nonce record outage
When the nonce record cannot be read or written, an ID token operation SHALL be 503 with the code `service-unavailable`, and the system SHALL store nothing.

#### Scenario: An unavailable nonce record fails closed
- **WHEN** the nonce record is unavailable and a caller sends `POST /v1/authentications/oauth` with a valid ID token and its nonce
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no identity

### Requirement: Attempt limits
The HTTP API SHALL count each request that passes the request shape rule before it runs the operation, in fixed windows, and SHALL refuse a request over a limit with 429, the code `too-many-attempts`, and a `Retry-After` header of the seconds left in the window, rounded up. A refused request SHALL store nothing and SHALL not use a nonce.

#### Scenario: A refused request has a retry time
- **WHEN** a request is over a limit whose window ends in 90.2 seconds
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the `Retry-After` header is `91`

#### Scenario: An invalid request is not counted
- **WHEN** a client address has sent 10 sign-up requests with a malformed JSON body within the current hour and sends a valid sign-up
- **THEN** the response status is 201

### Requirement: Sign-up attempt limit
Both sign-up operations together SHALL allow 10 requests per client address per hour.

#### Scenario: The eleventh sign-up in an hour is refused
- **WHEN** a client address has sent 10 sign-up requests within the current hour and sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the `Retry-After` header is the whole seconds left in that hour
- **AND** the system stores no user

#### Scenario: Sign-ups for both methods share a count
- **WHEN** a client address has sent 6 password sign-ups and 4 ID token sign-ups within the current hour and sends another password sign-up
- **THEN** the response status is 429

### Requirement: Sign-in attempt limits
Both sign-in operations together SHALL allow 50 requests per client address per 15 minutes. Password sign-in SHALL also allow 10 requests per email, under the email rule's normalization, per 15 minutes, from any address.

#### Scenario: The fifty-first sign-in from an address is refused
- **WHEN** a client address has sent 30 password sign-ins and 20 ID token sign-ins within 15 minutes and sends another sign-in
- **THEN** the response status is 429

#### Scenario: Password sign-ins are limited per email across addresses
- **WHEN** 10 password sign-in requests for `jsmith@example.com` arrived from 10 client addresses within 15 minutes and a caller sends another for `JSmith@Example.com` from a new address
- **THEN** the response status is 429 with the code `too-many-attempts`

### Requirement: Counted address
An IPv6 client address SHALL be counted by its first 64 bits. An IPv4-mapped IPv6 address SHALL be counted as its IPv4 address.

#### Scenario: Addresses in one IPv6 /64 share a count
- **WHEN** `2001:db8::1` has sent 50 sign-in requests within 15 minutes and `2001:db8::2` sends a sign-in request
- **THEN** the response status is 429

#### Scenario: A mapped address counts as IPv4
- **WHEN** `203.0.113.7` has sent 50 sign-in requests within 15 minutes and `::ffff:203.0.113.7` sends a sign-in request
- **THEN** the response status is 429

### Requirement: Attempt store outage
The attempt counts SHALL be shared by every running instance. When the shared store for counts cannot be read or written, every operation SHALL be 503 with the code `service-unavailable`, SHALL store nothing, and SHALL not use a nonce. No instance SHALL count on its own.

#### Scenario: An unavailable store fails closed
- **WHEN** the shared store for counts is unavailable and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no user

#### Scenario: Counts are shared across instances
- **WHEN** one client address has sent 10 sign-up requests within an hour, spread over two instances, and sends another to either instance
- **THEN** the response status is 429

### Requirement: Client address
The client address SHALL be the address of the connection. When the configuration names a number of trusted proxy hops greater than 0, the client address SHALL be found by appending the connection address to the `X-Forwarded-For` list, skipping that many entries from the right, and taking the next one. The configuration default SHALL be 0.

#### Scenario: Without trusted proxies the header is ignored
- **WHEN** trusted proxy hops is 0, the connection address is `203.0.113.7`, and the request carries `X-Forwarded-For: 198.51.100.1`
- **THEN** the client address is `203.0.113.7`

#### Scenario: One trusted proxy reads the last forwarded entry
- **WHEN** trusted proxy hops is 1, the connection address is `10.0.0.2`, and the request carries `X-Forwarded-For: 198.51.100.9, 198.51.100.1`
- **THEN** the client address is `198.51.100.1`

### Requirement: Failure responses
Every failure response SHALL be `application/problem+json` with `type` `about:blank`, `title` the status reason phrase, `status`, and `code`, and nothing else. It SHALL NOT include a stack trace, an internal error message, or a validator message.

#### Scenario: An unexpected failure hides its cause
- **WHEN** the database is unavailable and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 500 with the code `internal-error`
- **AND** the response body has only `type`, `title`, `status`, and `code`

#### Scenario: A schema failure hides the validator message
- **WHEN** a caller sends `POST /v1/users/password` with an extra `roles` field
- **THEN** the response body has only `type`, `title`, `status`, and `code`

### Requirement: Failure codes
Each failure SHALL carry the code and status of this table:

| Code | Status |
| --- | --- |
| `invalid-request` | 400 |
| `authentication-failed` | 401 |
| `invalid-id-token` | 401 |
| `not-found` | 404 |
| `method-not-allowed` | 405 |
| `email-already-used` | 409 |
| `oauth-identity-already-used` | 409 |
| `payload-too-large` | 413 |
| `unsupported-media-type` | 415 |
| `invalid-user` | 422 |
| `too-many-attempts` | 429 |
| `internal-error` | 500 |
| `service-unavailable` | 503 |

#### Scenario: Each failure carries its table status
- **WHEN** a caller receives a failure with the code `too-many-attempts`
- **THEN** the response status is 429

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

### Requirement: Response headers
Every response SHALL carry `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.

#### Scenario: A sign-in response is not cached
- **WHEN** a caller sends `POST /v1/authentications/password` with a matching password
- **THEN** the response carries `Cache-Control: no-store`

### Requirement: Cross-origin allow list
The HTTP API SHALL answer a cross-origin request only from an origin in its configured allow list, compared exactly. An allowed response SHALL carry `Access-Control-Allow-Origin` set to that origin and `Vary: Origin`. A request from another origin SHALL carry no `Access-Control-Allow-*` header. No response SHALL carry `Access-Control-Allow-Credentials`. An empty allow list SHALL allow no cross-origin request.

#### Scenario: An allowed origin gets its own origin back
- **WHEN** the allow list is `https://app.example.com` and a browser sends `POST /v1/users/password` from `https://app.example.com`
- **THEN** `Access-Control-Allow-Origin` is `https://app.example.com`
- **AND** the response has no `Access-Control-Allow-Credentials` header

### Requirement: Cross-origin preflight
For an allowed origin, a preflight SHALL be 204 with `Access-Control-Allow-Origin` set to that origin, `Access-Control-Allow-Methods` `POST`, `Access-Control-Allow-Headers` `Content-Type`, `Access-Control-Max-Age` `600`, and `Vary: Origin`.

#### Scenario: An allowed origin passes the preflight
- **WHEN** the allow list is `https://app.example.com` and a browser sends a preflight from `https://app.example.com` for `POST /v1/users/password`
- **THEN** the response status is 204
- **AND** `Access-Control-Allow-Origin` is `https://app.example.com`

#### Scenario: Another origin gets no allow header
- **WHEN** the allow list is `https://app.example.com` and a browser sends a preflight from `https://evil.example`
- **THEN** the response has no `Access-Control-Allow-Origin` header

### Requirement: HTTP configuration
The HTTP API SHALL read its listen host, listen port, trusted proxy hops, and allowed origins from the environment. It SHALL refuse to start when the port is not an integer from 1 through 65535, when trusted proxy hops is not an integer from 0 through 10, or when an allowed origin is not an `https` origin, or an `http` origin whose host is `localhost` or `127.0.0.1`, with no path, query, fragment, user, or password. The startup error SHALL name the variable.

#### Scenario: A well-formed configuration starts
- **WHEN** the host is `127.0.0.1`, the port is `20021`, trusted proxy hops is `0`, and the allowed origins are `http://localhost:5173`
- **THEN** the HTTP API listens on `127.0.0.1:20021`

#### Scenario: An origin with a path stops startup
- **WHEN** the allowed origins are `https://app.example.com/login`
- **THEN** the HTTP API does not start
- **AND** the startup error names the allowed origins variable

#### Scenario: An http origin that is not local stops startup
- **WHEN** the allowed origins are `http://app.example.com`
- **THEN** the HTTP API does not start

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

### Requirement: Verification token shape
A verification token in a request SHALL be exactly 43 characters from the base64url alphabet. Any other token SHALL be rejected under the request shape rule.

#### Scenario: A short verification token is rejected
- **WHEN** a caller sends `POST /v1/email-verifications` with a token of 42 base64url characters
- **THEN** the response status is 400 with the code `invalid-request`
- **AND** the attempt is not counted

#### Scenario: A token outside the base64url alphabet is rejected
- **WHEN** a caller sends `POST /v1/email-verifications` with a token of 43 characters that contains `=`
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Verification failure codes
The email-not-verified failure SHALL be 403 with the code `email-not-verified`. The invalid-verification-token failure SHALL be 422 with the code `invalid-verification-token`. Both follow the failure response rule.

#### Scenario: An unverified sign-in carries its code
- **WHEN** a caller receives a failure with the code `email-not-verified`
- **THEN** the response status is 403

### Requirement: Verify an email
`POST /v1/email-verifications` SHALL verify an email under the verify rule of the user capability and answer 204 with no body. It SHALL NOT return the user, sign the user in, or issue a session, a cookie, or a token.

#### Scenario: A live token verifies the email
- **WHEN** a user signed up with email `jsmith@example.com` and a caller sends `POST /v1/email-verifications` with the token from the verification mail
- **THEN** the response status is 204 with no body
- **AND** `POST /v1/authentications/password` for that user then answers 200

#### Scenario: A used token is refused
- **WHEN** a caller sends `POST /v1/email-verifications` twice with the same token
- **THEN** the second response status is 422 with the code `invalid-verification-token`

### Requirement: Request a verification mail
`POST /v1/email-verification-requests` SHALL request a verification mail under the request rule of the user capability and answer 202 with no body, whether or not the email belongs to a user and whether or not it is verified. A malformed email SHALL also be 202 and send nothing.

#### Scenario: An unverified user receives a new mail
- **WHEN** the email `jsmith@example.com` is not verified and a caller sends `POST /v1/email-verification-requests` with that email
- **THEN** the response status is 202 with no body
- **AND** the system sends one verification mail to `jsmith@example.com`

#### Scenario: Every request gets the same answer
- **WHEN** a caller sends `POST /v1/email-verification-requests` with an unverified email, a verified email, an unknown email, and `not-an-email`
- **THEN** each response status is 202
- **AND** the four response bodies are identical

#### Scenario: A request succeeds when the mail server is down
- **WHEN** the mail server is unavailable and a caller sends `POST /v1/email-verification-requests` with an unverified email
- **THEN** the response status is 202

### Requirement: Verification attempt limits
`POST /v1/email-verifications` SHALL allow 30 requests per client address per hour. `POST /v1/email-verification-requests` SHALL allow 10 requests per client address per hour, and 3 requests per email, under the email rule's normalization, per hour from any address. These limits follow the attempt limit rules and share none of their counts with sign-up or sign-in.

#### Scenario: The fourth request for one email in an hour is refused
- **WHEN** 3 verification mail requests for `jsmith@example.com` arrived within the current hour from different client addresses and a caller sends another for `JSmith@Example.com`
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system sends no mail

#### Scenario: The thirty-first verification from an address is refused
- **WHEN** a client address has sent 30 verification requests within the current hour and sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system verifies no email

#### Scenario: Verification requests do not use the sign-up count
- **WHEN** a client address has sent 10 sign-up requests within the current hour and sends `POST /v1/email-verification-requests`
- **THEN** the response status is 202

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

#### Scenario: Browsers cannot send the forwarding headers
- **WHEN** a browser on an allowed origin sends a preflight asking for `pimiento-client-address`
- **THEN** `Access-Control-Allow-Headers` names only `Content-Type`

### Requirement: Forwarding secrets configuration
The HTTP API SHALL read an optional, comma-separated list of at most two forwarding secrets from the environment. It SHALL refuse to start when the list has more than two entries, or an entry is not at least 32 visible ASCII characters other than a comma, and the startup error SHALL name the variable.

#### Scenario: No forwarding secrets starts
- **WHEN** the forwarding secrets are empty
- **THEN** the HTTP API starts and accepts no forwarded client address

#### Scenario: Two secrets accept either during a rotation
- **WHEN** the forwarding secrets are an old and a new secret, and a caller forwards a client address with either
- **THEN** the client address is the forwarded one

#### Scenario: Three forwarding secrets stop startup
- **WHEN** the forwarding secrets list three entries
- **THEN** the HTTP API does not start
- **AND** the startup error names the forwarding secrets variable

#### Scenario: A short forwarding secret stops startup
- **WHEN** the forwarding secrets are `short-secret`
- **THEN** the HTTP API does not start
- **AND** the startup error names the forwarding secrets variable
