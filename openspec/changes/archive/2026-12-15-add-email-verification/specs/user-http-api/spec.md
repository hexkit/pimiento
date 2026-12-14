# Spec Delta

## MODIFIED Requirements

### Requirement: Operations
The HTTP API SHALL offer exactly six operations, each a `POST` with a JSON body. `/v1/users/password` and `/v1/users/oauth` sign up and answer 201 with the created user. `/v1/authentications/password` and `/v1/authentications/oauth` sign in and answer 200 with the user. `/v1/email-verifications` and `/v1/email-verification-requests` serve email verification. The HTTP API SHALL NOT offer find, set-password, or link operations.

#### Scenario: Sign-up and sign-in are the only user operations
- **WHEN** a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201
- **AND** the API has no route that finds a user, sets a password, or links an identity

#### Scenario: No operation verifies through a GET
- **WHEN** a caller sends `GET /v1/email-verifications?token=` followed by a live token
- **THEN** the response status is 405 with the code `method-not-allowed`
- **AND** the email is not verified

### Requirement: OpenAPI document
The HTTP API SHALL serve its OpenAPI 3.1 document at `GET /docs/spec` and an interactive reference for it at `GET /docs`. The document SHALL describe each operation, its request schema, and each response, and SHALL state that the API never creates an admin.

#### Scenario: The OpenAPI document describes the operations
- **WHEN** a caller sends `GET /docs/spec`
- **THEN** the response is an OpenAPI 3.1 document with the six operations
- **AND** no request schema in it has a `roles` property
- **AND** each request schema forbids properties it does not name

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
A success response that carries a user SHALL be `application/json` with the user's `id`, `email`, `roles`, `passwordSet`, `emailVerified`, and `oauthIdentities`, each identity as its `issuer` and `subject`. It SHALL NOT include the password, the password hash, an ID token, a nonce, a verification token, a created time, or an updated time.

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
The invalid-user failure SHALL be `invalid-user`, the email-already-used failure `email-already-used`, the oauth-identity-already-used failure `oauth-identity-already-used`, the oauth-provider failure `invalid-id-token`, the authentication failure `authentication-failed`, the email-not-verified failure `email-not-verified`, and the invalid-verification-token failure `invalid-verification-token`. Any other failure SHALL be `internal-error`.

#### Scenario: An oauth-provider failure is an invalid ID token
- **WHEN** a caller sends `POST /v1/authentications/oauth` with an expired ID token and its nonce
- **THEN** the response status is 401 with the code `invalid-id-token`

#### Scenario: An expired verification token is an invalid verification token
- **WHEN** a caller sends `POST /v1/email-verifications` with a token issued more than 24 hours ago
- **THEN** the response status is 422 with the code `invalid-verification-token`

## ADDED Requirements

### Requirement: Operation bodies
A password operation's body SHALL be `email` and `password`. An ID token operation's body SHALL be `idToken` and `nonce`. The `/v1/email-verifications` body SHALL be `token`, and the `/v1/email-verification-requests` body SHALL be `email`.

#### Scenario: A verification body names only the token
- **WHEN** a caller sends `POST /v1/email-verifications` with `token` and `email`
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
