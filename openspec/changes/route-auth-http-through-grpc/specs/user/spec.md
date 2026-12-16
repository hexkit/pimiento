# Spec Delta

## ADDED Requirements

### Requirement: User failure details
Each named failure of an internal gRPC service of the user concept SHALL carry a `google.rpc.ErrorInfo` in the `grpc-status-details-bin` trailer, with the domain `auth.user.v1` and a reason the auth gRPC contract declares.

#### Scenario: A named failure carries its domain
- **WHEN** an internal caller sends a request that fails with a named failure
- **THEN** the trailer carries an `ErrorInfo` with the domain `auth.user.v1`

### Requirement: User record failure statuses
Each internal gRPC service of the user concept SHALL answer these failures with this status and reason: invalid-user `INVALID_ARGUMENT` with `INVALID_USER`, missing user `NOT_FOUND` with `USER_NOT_FOUND`, email-already-used `ALREADY_EXISTS` with `USER_EMAIL_ALREADY_USED`, oauth-identity-already-used `ALREADY_EXISTS` with `OAUTH_IDENTITY_ALREADY_USED`, and issuer already linked `ALREADY_EXISTS` with `OAUTH_ISSUER_ALREADY_LINKED`.

#### Scenario: A repeated email is named
- **WHEN** a user with `jsmith@example.com` is stored and an internal caller creates a user with that email
- **THEN** the status is `ALREADY_EXISTS`
- **AND** the `ErrorInfo` has the domain `auth.user.v1` and the reason `USER_EMAIL_ALREADY_USED`

### Requirement: Sign-in failure statuses
Each internal gRPC service of the user concept SHALL answer these failures with this status and reason, in the domain `auth.user.v1`: authentication `UNAUTHENTICATED` with `AUTHENTICATION_FAILED`, oauth-provider `UNAUTHENTICATED` with `INVALID_ID_TOKEN`, email-not-verified `FAILED_PRECONDITION` with `EMAIL_NOT_VERIFIED`, and email already verified `FAILED_PRECONDITION` with `EMAIL_ALREADY_VERIFIED`.

#### Scenario: A wrong password is named
- **WHEN** an internal caller authenticates `jsmith@example.com` with a wrong password
- **THEN** the status is `UNAUTHENTICATED` with the reason `AUTHENTICATION_FAILED`

### Requirement: Token failure statuses
Each internal gRPC service of the user concept SHALL answer these failures with this status and reason, in the domain `auth.user.v1`: invalid-verification-token `INVALID_ARGUMENT` with `INVALID_EMAIL_VERIFICATION_TOKEN`, invalid-password-reset-token `INVALID_ARGUMENT` with `INVALID_PASSWORD_RESET_TOKEN`, invalid-access-token `UNAUTHENTICATED` with `INVALID_ACCESS_TOKEN`, and forbidden `PERMISSION_DENIED` with `ACCESS_FORBIDDEN`.

#### Scenario: An expired reset token is named
- **WHEN** an internal caller resets a password with a reset token issued more than 1 hour ago
- **THEN** the status is `INVALID_ARGUMENT` with the reason `INVALID_PASSWORD_RESET_TOKEN`

### Requirement: Attempt limit status
Each internal gRPC service of the user concept SHALL answer a request over an attempt limit with `RESOURCE_EXHAUSTED` and the reason `TOO_MANY_ATTEMPTS`, in the domain `auth.user.v1`, and a `google.rpc.RetryInfo` whose delay is the whole seconds left in the window, rounded up.

#### Scenario: An attempt limit carries its wait
- **WHEN** a client address is over the sign-up limit, whose window ends in 90.2 seconds, and a sign-up naming it arrives
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`
- **AND** the `RetryInfo` delay is 91 seconds

### Requirement: Shared store outage statuses
Each internal gRPC service of the user concept SHALL answer an unavailable shared store with `UNAVAILABLE` and the reason of that store, in the domain `auth.user.v1`: `ACCESS_TOKEN_STORE_UNAVAILABLE`, `ATTEMPT_STORE_UNAVAILABLE`, `OAUTH_NONCE_STORE_UNAVAILABLE`, or `OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE`.

#### Scenario: An attempt store outage is named
- **WHEN** the attempt store cannot be reached and an internal caller signs up a user
- **THEN** the status is `UNAVAILABLE` with the reason `ATTEMPT_STORE_UNAVAILABLE`
- **AND** the system stores no user

### Requirement: Unnamed user failures are internal
Any other failure of a user gRPC service SHALL be `INTERNAL` without an `ErrorInfo`. No status details or trailer SHALL include an internal error message, a provider message, or a stack trace.

#### Scenario: An expired ID token hides the provider message
- **WHEN** an internal caller authenticates with an expired ID token
- **THEN** the status is `UNAUTHENTICATED` with the reason `INVALID_ID_TOKEN`
- **AND** the status details do not say that the token expired

#### Scenario: A database outage is internal
- **WHEN** the auth database cannot be reached and an internal caller finds a user
- **THEN** the status is `INTERNAL`
- **AND** the trailer carries no `ErrorInfo`

### Requirement: Self-service through gRPC
The system SHALL expose sign-up and sign-in with a password or an ID token, email verification, verification mail requests, password reset, and password reset requests through an internal gRPC service, with the rules, mail, and results these operations have over HTTP. The service SHALL NOT authenticate its caller and SHALL never create an admin.

#### Scenario: A sign-in through gRPC returns a grant
- **WHEN** an internal caller signs in with the password of `jsmith@example.com` and the client address `203.0.113.7`
- **THEN** the response carries an access token, its expiry, and that user

#### Scenario: A self-service sign-up creates a member
- **WHEN** an internal caller signs up `jsmith@example.com` with a password
- **THEN** the response carries a user whose only role is member

### Requirement: Self-service counts the named address
Each self-service gRPC request SHALL name the end user's client address, and the attempt limits SHALL count that address.

#### Scenario: The named client address is counted
- **WHEN** an internal caller has sent 10 sign-ups within the current hour, each naming the client address `203.0.113.7`, and sends another naming it
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`
- **AND** the system stores no user
