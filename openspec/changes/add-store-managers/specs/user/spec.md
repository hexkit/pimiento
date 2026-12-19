# Spec Delta

## ADDED Requirements

### Requirement: Delete users
The system SHALL remove the stored users named by a list of identifiers, each together with its password credential, its linked OpenID identities, and its pending email verification and password reset tokens, in one transaction, and SHALL return the identifiers it removed, in lowercase. An identifier that no user has, or that is not a UUID, SHALL be left out of the result and change nothing. The internal `UserService` SHALL offer this as `DeleteMany`.

#### Scenario: Delete two stored users
- **WHEN** an internal caller deletes the identifiers of stored users A and B
- **THEN** the result holds the identifiers of A and B
- **AND** a later find of either identifier returns no user

#### Scenario: Unknown identifiers are left out
- **WHEN** an internal caller deletes the identifier of stored user A, a UUID that no user has, and `not-a-uuid`
- **THEN** the result holds only the identifier of A
- **AND** user A is no longer stored

#### Scenario: Deleting nothing stored succeeds
- **WHEN** an internal caller deletes a UUID that no user has
- **THEN** the result is an empty list

#### Scenario: An uppercase identifier deletes the user
- **WHEN** an internal caller deletes the identifier of stored user A written in uppercase
- **THEN** the result holds the identifier of A in lowercase

#### Scenario: A deleted user's email can sign up again
- **WHEN** an internal caller deletes the user with email `jsmith@example.com` and a shopper then signs up with `jsmith@example.com`
- **THEN** the system stores a new user with a new identifier

#### Scenario: A deleted user's OpenID identity can be used again
- **WHEN** an internal caller deletes a user with a linked OpenID identity and a caller then creates a user from an ID token with that issuer and subject
- **THEN** the system stores a new user with that identity

#### Scenario: A deleted user's access token stops working
- **WHEN** a user signed in, an internal caller deletes that user, and the access token is then authenticated
- **THEN** the authentication fails as an invalid access token

#### Scenario: A pending reset link stops working
- **WHEN** a user requested a password reset, an internal caller deletes that user, and the reset link is then used
- **THEN** the caller receives the invalid-password-reset-token failure

#### Scenario: Concurrent deletes report each user once
- **WHEN** two internal callers delete the identifier of stored user A at the same time
- **THEN** exactly one result holds the identifier of A

### Requirement: Delete list limits
A delete SHALL name 1 through 50 identifiers. An empty list or more than 50 entries SHALL be the invalid-user-ids failure, and the system SHALL remove no user. The gRPC service SHALL answer it as `INVALID_ARGUMENT` with the reason `INVALID_USER_IDS`.

#### Scenario: Too many identifiers are refused
- **WHEN** an internal caller deletes 51 identifiers, one of them a stored user's
- **THEN** the caller receives the invalid-user-ids failure
- **AND** that user is still stored

#### Scenario: An empty list is refused
- **WHEN** an internal caller deletes with no identifiers
- **THEN** the status is `INVALID_ARGUMENT`
- **AND** the `ErrorInfo` reason is `INVALID_USER_IDS`

### Requirement: Search users by identifiers
The internal user search SHALL accept an optional list of user identifiers, `ids`. When `ids` has entries, the search SHALL return only stored users whose identifier is in the list, matched as a hyphenated UUID regardless of the letter case of its hexadecimal digits, combined with the other criteria as all of them, and ordered and paged as any search.

#### Scenario: Search by two identifiers
- **WHEN** an internal caller searches with the identifiers of stored users A and B and a page size of 2
- **THEN** the result is users A and B, ordered by email

#### Scenario: Unknown identifiers are left out
- **WHEN** an internal caller searches with the identifier of stored user A and a UUID that no user has
- **THEN** the result is user A

#### Scenario: An uppercase identifier matches
- **WHEN** an internal caller searches with the identifier of stored user A written in uppercase
- **THEN** the result is user A with its identifier in lowercase

#### Scenario: Identifiers and email are combined
- **WHEN** user A has email `jsmith@example.com` and an internal caller searches with user B's identifier and the email text `jsmith`
- **THEN** the result contains no user

#### Scenario: Search by identifiers needs no email text
- **WHEN** an internal caller searches with the identifier of stored user A and no email text
- **THEN** the result is user A

### Requirement: Search identifier list limits
An entry of `ids` that is not a UUID SHALL match no user. More than 50 entries SHALL be the invalid-user-query failure, and the system SHALL return no user. An empty list SHALL filter nothing.

#### Scenario: A malformed identifier matches no user
- **WHEN** an internal caller searches with `not-a-uuid`
- **THEN** the result contains no user

#### Scenario: Too many identifiers are refused
- **WHEN** an internal caller searches with 51 identifiers
- **THEN** the caller receives the invalid-user-query failure
