# access-token Specification

## Purpose

Lets a user who signed in prove it on later requests with an access token, and lets the user or a password change end that proof.

## Requirements

### Requirement: Issue an access token at sign-in
A successful password sign-in or ID token sign-in SHALL issue a new access token for that user and SHALL return the token, the time it expires, and the user. A refused sign-in SHALL issue no token.

#### Scenario: A password sign-in issues a token
- **WHEN** a user with the verified email `jsmith@example.com` and password `correct-horse` signs in with those values
- **THEN** the result has an access token, an expiry time, and that user

#### Scenario: A refused sign-in issues no token
- **WHEN** a caller signs in with `jsmith@example.com` and another password
- **THEN** the caller receives an authentication failure
- **AND** no access token is stored

#### Scenario: An unverified email issues no token
- **WHEN** a user with the unverified email `jsmith@example.com` signs in with the matching password
- **THEN** the caller receives an email-not-verified failure
- **AND** no access token is stored

#### Scenario: Each sign-in issues its own token
- **WHEN** the same user signs in twice
- **THEN** the two access tokens differ
- **AND** both authenticate that user

### Requirement: Access token shape
An access token SHALL be 43 characters from the base64url alphabet, encoding 32 random bytes. The system SHALL store only a one-way hash of it, never the token.

#### Scenario: A token has 43 base64url characters
- **WHEN** a user signs in
- **THEN** the access token matches `^[A-Za-z0-9_-]{43}$`

#### Scenario: The store holds no token
- **WHEN** a user signs in and the token store is read
- **THEN** no stored key or value contains the access token

### Requirement: Access token lifetime
An access token SHALL expire 7 days after it was issued. Using it SHALL NOT extend it.

#### Scenario: A token works before its expiry
- **WHEN** a user signed in 6 days and 23 hours ago and authenticates with that token
- **THEN** the caller is that user

#### Scenario: A token is refused after its expiry
- **WHEN** a user signed in 7 days and 1 second ago and authenticates with that token
- **THEN** the caller receives an invalid-access-token failure

#### Scenario: Use does not extend a token
- **WHEN** a user signed in 6 days ago, authenticated with the token every hour since, and authenticates 1 day and 1 second later
- **THEN** the caller receives an invalid-access-token failure

### Requirement: Authenticate with an access token
Authenticating with a live access token SHALL return the user behind it as stored now, including its roles, never a copy taken at sign-in. A token that is malformed, unknown, expired, or revoked, or whose user is no longer stored, SHALL be an invalid-access-token failure.

#### Scenario: A live token returns its user
- **WHEN** a caller authenticates with a token issued to `jsmith@example.com`
- **THEN** the caller receives that user

#### Scenario: A change to the user applies to the next request
- **WHEN** a user signed in, an internal caller then linked an OpenID identity to that user, and the user authenticates with the same token
- **THEN** the returned user has that identity

#### Scenario: An unknown token is refused
- **WHEN** a caller authenticates with 43 base64url characters that were never issued
- **THEN** the caller receives an invalid-access-token failure

#### Scenario: A malformed token is refused without a lookup
- **WHEN** a caller authenticates with an empty token, or a token of 42 characters
- **THEN** the caller receives an invalid-access-token failure
- **AND** the token store is not read

### Requirement: Admin access
Authenticating as an admin SHALL return the user when the token is live and the user has the admin role. A live token whose user lacks the admin role SHALL be a forbidden failure. An invalid token SHALL be an invalid-access-token failure.

#### Scenario: An admin passes
- **WHEN** a user with the roles admin and member authenticates as an admin
- **THEN** the caller receives that user

#### Scenario: A member is forbidden
- **WHEN** a user with only the role member authenticates as an admin
- **THEN** the caller receives a forbidden failure

#### Scenario: An invalid token is not forbidden
- **WHEN** a caller with a revoked token authenticates as an admin
- **THEN** the caller receives an invalid-access-token failure

### Requirement: Sign out
Signing out with a live access token SHALL revoke that token and no other. Signing out with an invalid token SHALL be an invalid-access-token failure.

#### Scenario: Sign-out ends the token
- **WHEN** a user signs out with a live token
- **THEN** authenticating with that token is an invalid-access-token failure

#### Scenario: Sign-out keeps the user's other tokens
- **WHEN** a user signed in on two devices and signs out on one
- **THEN** the token of the other device still authenticates that user

#### Scenario: A second sign-out is refused
- **WHEN** a user signs out twice with the same token
- **THEN** the second sign-out is an invalid-access-token failure

### Requirement: A password change ends every access token
A password reset and a password set by an internal caller SHALL end every access token of that user issued before the change, in the same step that stores the new password. A token issued after the change from a sign-in whose password check read the previous password SHALL be refused too. A refused password change SHALL end no token. A password change SHALL NOT depend on the token store.

#### Scenario: A reset ends every token
- **WHEN** a user signed in on two devices and then resets the password with a live reset token
- **THEN** both tokens are invalid-access-token failures

#### Scenario: A password set by an internal caller ends every token
- **WHEN** a user signed in and an internal caller sets that user's password
- **THEN** the token is an invalid-access-token failure

#### Scenario: A refused reset keeps the tokens
- **WHEN** a user signed in and a caller resets with a used reset token
- **THEN** the caller receives an invalid-password-reset-token failure
- **AND** the user's token still authenticates

#### Scenario: A losing concurrent reset ends no newer token
- **WHEN** two callers reset with the same live reset token at the same time, one reset is stored, and the user then signs in with the new password before the other reset finishes
- **THEN** the other caller receives an invalid-password-reset-token failure
- **AND** the token from that later sign-in still authenticates

#### Scenario: A sign-in that checked the old password gets a dead token
- **WHEN** a password sign-in has checked the old password, and the password is reset before that sign-in issues its token
- **THEN** authenticating with the issued token is an invalid-access-token failure

#### Scenario: A password change works while the token store is down
- **WHEN** a user signed in, the token store becomes unavailable, and an internal caller sets that user's password
- **THEN** the new password is stored
- **AND** once the token store is back, the token issued before the change is an invalid-access-token failure

### Requirement: Access tokens are shared state
Every running instance SHALL see the same access tokens. When the token store cannot be read or written, sign-in, authentication, and sign-out SHALL be a token-store-unavailable failure. No instance SHALL keep tokens in process memory or accept a token it cannot check.

#### Scenario: A token issued by one instance works on another
- **WHEN** a user signs in through one instance and authenticates through another
- **THEN** the caller is that user

#### Scenario: Sign-out on one instance applies everywhere
- **WHEN** a user signs out through one instance and authenticates through another with the same token
- **THEN** the caller receives an invalid-access-token failure

#### Scenario: An unavailable store fails closed
- **WHEN** the token store is unavailable and a caller authenticates with a token issued before the outage
- **THEN** the caller receives a token-store-unavailable failure

#### Scenario: Sign-in refuses when it cannot store the token
- **WHEN** the token store is unavailable, the attempt counts are available, and a user signs in with a matching password
- **THEN** the caller receives a token-store-unavailable failure
- **AND** the caller receives no token
- **AND** the sign-in still counts toward the sign-in attempt limits

#### Scenario: An ID token sign-in keeps its earlier steps when it cannot store the token
- **WHEN** the token store is unavailable, the attempt counts and the nonce record are available, and a caller signs in with a valid ID token whose verified email belongs to a user with no identity for that issuer
- **THEN** the caller receives a token-store-unavailable failure
- **AND** the caller receives no token
- **AND** the sign-in counts toward the sign-in attempt limits
- **AND** the nonce is used, so the same ID token and nonce are refused afterwards
- **AND** the identity stays linked to that user

### Requirement: Access tokens through gRPC
The system SHALL expose authenticate, admin access, and sign-out through an internal gRPC service. Each request SHALL carry the access token as the end user sent it. The service SHALL answer the user behind a live token as the authenticate requirement describes, and its failures as the user gRPC status codes requirement describes. The service SHALL NOT authenticate its caller.

#### Scenario: Authenticate through gRPC returns the user
- **WHEN** an internal caller authenticates with a live token issued to `jsmith@example.com`
- **THEN** the response carries that user with its roles

#### Scenario: A revoked token is unauthenticated
- **WHEN** an internal caller authenticates with a revoked token
- **THEN** the status is `UNAUTHENTICATED` with the reason `INVALID_ACCESS_TOKEN`

#### Scenario: A member is denied admin access
- **WHEN** an internal caller asks for admin access with a live token of a user whose only role is member
- **THEN** the status is `PERMISSION_DENIED` with the reason `ACCESS_FORBIDDEN`

#### Scenario: A token store outage is unavailable
- **WHEN** the token store cannot be read and an internal caller authenticates
- **THEN** the status is `UNAVAILABLE` with the reason `ACCESS_TOKEN_STORE_UNAVAILABLE`
