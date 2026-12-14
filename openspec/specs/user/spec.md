# user Specification

## Purpose

Records the users who can sign in, each with an email and at least one role, by a password, an OpenID provider, or both.

## Requirements

### Requirement: User result
The system SHALL return a user as its identifier, email, roles, whether a password is set, and each linked OpenID identity as its issuer and subject.

#### Scenario: A returned user omits secrets and timestamps
- **WHEN** a caller creates or finds a user
- **THEN** the result contains that identifier, email, roles, whether a password is set, and each issuer and subject
- **AND** the result does not include the password, the password hash, an ID token, a created time, or an updated time

### Requirement: Roles
The system SHALL keep at least one role on every user, SHALL accept only `admin` and `member`, each at most once, and SHALL keep the submitted order. Any other role list SHALL be an invalid-user failure, and the system SHALL store no user.

#### Scenario: A member is stored
- **WHEN** a caller creates a user with the role member
- **THEN** the stored roles are member

#### Scenario: Admin and member are stored in submitted order
- **WHEN** a caller creates a user with the roles admin and member
- **THEN** the stored roles are admin then member

#### Scenario: No role is rejected
- **WHEN** a caller creates a user with no roles
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An unknown role is rejected
- **WHEN** a caller creates a user with the role owner
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: A repeated role is rejected
- **WHEN** a caller creates a user with the roles member and member
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

### Requirement: Email
The system SHALL remove leading and trailing spaces, store the remaining email in lowercase, and accept only a value of 1 through 254 Unicode code points with one `@`, a non-empty local part, no spaces, no U+0000, and a domain that contains a dot. Any other email SHALL be an invalid-user failure, and the system SHALL store no user.

#### Scenario: Mixed case is stored in lowercase
- **WHEN** a caller creates a user with email `JSmith@Example.com`
- **THEN** the stored email is `jsmith@example.com`

#### Scenario: Surrounding spaces are removed
- **WHEN** a caller creates a user with email ` jsmith@example.com `
- **THEN** the stored email is `jsmith@example.com`

#### Scenario: An empty email is rejected
- **WHEN** a caller creates a user with an empty email
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email without an at-sign is rejected
- **WHEN** a caller creates a user with email `jsmith.example.com`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email with two at-signs is rejected
- **WHEN** a caller creates a user with email `js@mith@example.com`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email whose domain has no dot is rejected
- **WHEN** a caller creates a user with email `jsmith@example`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email with U+0000 is rejected
- **WHEN** a caller creates a user with email `js\u0000mith@example.com`, which contains U+0000
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email of 255 code points is rejected
- **WHEN** a caller creates a user with an email of 255 code points
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

### Requirement: Email is unique
The system SHALL reject a second user with the same stored email as an email-already-used failure and SHALL leave every stored user unchanged.

#### Scenario: The same email in another case is rejected
- **WHEN** a user with email `jsmith@example.com` is stored and a caller creates a user with email `JSmith@Example.com`
- **THEN** the caller receives an email-already-used failure
- **AND** the stored user remains one user

#### Scenario: An ID token for a stored email does not create a second user
- **WHEN** a user with email `jsmith@example.com` is stored and a caller creates a user from an ID token whose email claim is `jsmith@example.com`
- **THEN** the caller receives an email-already-used failure
- **AND** the system stores no OpenID identity

### Requirement: Create a user with a password
The system SHALL store one user from an email, a password, and roles, assign a new UUID version 4, and record that a password is set. The stored password SHALL NOT equal the submitted password. The user SHALL have no OpenID identity.

#### Scenario: Create with a password
- **WHEN** a caller creates a user with email `jsmith@example.com`, password `correct-horse`, and role member
- **THEN** the system stores that one user
- **AND** the identifier is a new UUID version 4
- **AND** a password is set
- **AND** the stored password is not `correct-horse`
- **AND** the user has no OpenID identity

### Requirement: Password normalization
The system SHALL normalize every submitted password with Unicode NFKC before it checks the length, stores the password, or compares it. The system SHALL NOT trim or otherwise change a password.

#### Scenario: Composed and decomposed characters sign in alike
- **WHEN** a user's password was set as `café-latte` with `é` as the single code point U+00E9 and a caller authenticates with `café-latte` whose `é` is `e` followed by U+0301
- **THEN** the result is that user

#### Scenario: Spaces are part of the password
- **WHEN** a user's password was set as ` correct-horse ` with a leading and a trailing space and a caller authenticates with `correct-horse`
- **THEN** the caller receives an authentication failure

### Requirement: Password length
The system SHALL accept a normalized password of 8 through 128 Unicode code points. Any other password SHALL be an invalid-user failure. Create SHALL store no user. Setting a password SHALL leave the stored password unchanged.

#### Scenario: A password of eight code points is stored
- **WHEN** a caller creates a user with a password of 8 code points
- **THEN** a password is set

#### Scenario: A password of 128 code points is stored
- **WHEN** a caller creates a user with a password of 128 code points
- **THEN** a password is set

#### Scenario: Length counts code points, not UTF-16 code units
- **WHEN** a caller creates a user with a password of 100 `😀`, which is 100 code points and 200 UTF-16 code units
- **THEN** a password is set

#### Scenario: A password of seven code points is rejected
- **WHEN** a caller creates a user with a password of 7 code points
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An empty password is rejected
- **WHEN** a caller creates a user with an empty password
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: A password of 129 code points is rejected
- **WHEN** a caller creates a user with a password of 129 code points
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: A short replacement leaves the previous password
- **WHEN** a stored user can sign in with password `correct-horse` and a caller sets a password of 7 code points
- **THEN** the caller receives an invalid-user failure
- **AND** the user can still sign in with password `correct-horse`

### Requirement: Create a user from an ID token
The system SHALL store one user from a valid ID token and roles, assign a new UUID version 4, and store no password. The email SHALL be the token `email` claim under the email rule. The identity issuer SHALL be the token `iss` claim and the subject SHALL be the token `sub` claim.

#### Scenario: Create from a verified ID token
- **WHEN** a caller creates a user with role member from an ID token whose `iss` is `https://accounts.google.com`, whose `sub` is `10769150350006150715113082367`, whose `email` is `JSmith@Example.com`, and whose `email_verified` is boolean true
- **THEN** the system stores one user with email `jsmith@example.com` and role member
- **AND** the identifier is a new UUID version 4
- **AND** no password is set
- **AND** the user has one identity with that issuer and that subject

#### Scenario: A token with no email is rejected
- **WHEN** a caller creates a user from an ID token that has no `email` claim
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

### Requirement: ID token audience
The system SHALL accept an ID token only when its `aud` claim contains the client id configured for its issuer. A single audience string and a list of audiences both satisfy that check when one entry is that client id. When `aud` lists more than one audience, the token SHALL carry an `azp` claim. When the token carries an `azp` claim, it SHALL equal that client id. Any other token SHALL be an oauth-provider failure, and the system SHALL store nothing.

#### Scenario: A token for another client is rejected
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller submits an ID token whose `aud` is `other-client`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A single matching audience without azp is accepted
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller creates a user from a valid ID token whose `aud` is `our-client` and that has no `azp` claim
- **THEN** the system stores that user

#### Scenario: A list of audiences with a matching azp is accepted
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller creates a user from a valid ID token whose `aud` is `other-client` and `our-client` and whose `azp` is `our-client`
- **THEN** the system stores that user

#### Scenario: A list of audiences without azp is rejected
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller submits an ID token whose `aud` is `other-client` and `our-client` and that has no `azp` claim
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A list of audiences with another azp is rejected
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller submits an ID token whose `aud` is `other-client` and `our-client` and whose `azp` is `other-client`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A single audience with another azp is rejected
- **WHEN** the client id configured for `https://accounts.google.com` is `our-client` and a caller submits an ID token whose `aud` is `our-client` and whose `azp` is `other-client`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

### Requirement: ID token email is verified
The system SHALL reject an ID token whose `email_verified` claim is not the boolean true as an invalid-user failure when creating a user, and SHALL store no user.

#### Scenario: A false email_verified claim is rejected
- **WHEN** a caller creates a user from an ID token whose `email_verified` is boolean false
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: A missing email_verified claim is rejected
- **WHEN** a caller creates a user from an ID token with no `email_verified` claim
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: A string email_verified claim is rejected
- **WHEN** a caller creates a user from an ID token whose `email_verified` is the string `true`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

### Requirement: Issuer configuration
The system SHALL read its accepted issuers from configuration, each entry an issuer and a client id. The system SHALL ignore an empty entry. The system SHALL refuse to start when an entry has no client id, has an empty client id, has an issuer that fails the issuer-identifier rule, or repeats an issuer of an earlier entry. An empty configuration SHALL start the system with no accepted issuer.

#### Scenario: A well-formed configuration starts
- **WHEN** the configured entries are `https://accounts.google.com` with client id `our-client` and an empty entry after a trailing separator
- **THEN** the system starts
- **AND** `https://accounts.google.com` is the one accepted issuer

#### Scenario: An http issuer stops startup
- **WHEN** a configured entry has the issuer `http://accounts.google.com`
- **THEN** the system does not start
- **AND** the startup error names that entry

#### Scenario: A missing client id stops startup
- **WHEN** a configured entry has the issuer `https://accounts.google.com` and no client id
- **THEN** the system does not start
- **AND** the startup error names that entry

#### Scenario: A repeated issuer stops startup
- **WHEN** two configured entries have the issuer `https://accounts.google.com`
- **THEN** the system does not start
- **AND** the startup error names the second entry

#### Scenario: No issuer configured
- **WHEN** the issuer configuration is empty and a caller submits an ID token
- **THEN** the system starts
- **AND** the caller receives an oauth-provider failure

### Requirement: Configured issuer
The system SHALL accept an ID token only when its `iss` claim is identical to a configured issuer. Any other `iss` SHALL be an oauth-provider failure, and the system SHALL store nothing and SHALL request no provider document.

#### Scenario: An issuer that is not configured is rejected
- **WHEN** the configured issuer is `https://accounts.google.com` and a caller submits an ID token whose `iss` is `https://example.com`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing
- **AND** the system requests no provider document

#### Scenario: An issuer in another case is rejected
- **WHEN** the configured issuer is `https://accounts.google.com` and a caller submits an ID token whose `iss` is `https://Accounts.google.com`
- **THEN** the caller receives an oauth-provider failure

### Requirement: Issuer identifier
The system SHALL accept an `iss` value only when it is an `https` URL with a host and with no user, password, query, or fragment. Any other `iss` SHALL be an oauth-provider failure, and the system SHALL request no provider document.

#### Scenario: An http issuer is rejected
- **WHEN** a caller submits an ID token whose `iss` is `http://accounts.google.com`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system requests no provider document

#### Scenario: An issuer with a query is rejected
- **WHEN** a caller submits an ID token whose `iss` is `https://accounts.google.com?x=1`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system requests no provider document

#### Scenario: An issuer with a fragment is rejected
- **WHEN** a caller submits an ID token whose `iss` is `https://accounts.google.com#id`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system requests no provider document

### Requirement: OpenID configuration first
The system SHALL first request the issuer's OpenID Provider Configuration at the issuer, with one trailing slash removed, followed by `/.well-known/openid-configuration`.

#### Scenario: A host issuer requests the OpenID configuration
- **WHEN** a caller submits a valid ID token whose `iss` is `https://accounts.google.com`
- **THEN** the system requests `https://accounts.google.com/.well-known/openid-configuration`

#### Scenario: A path issuer requests the OpenID configuration under its path
- **WHEN** a caller submits a valid ID token whose `iss` is `https://example.com/issuer1`
- **THEN** the system requests `https://example.com/issuer1/.well-known/openid-configuration`

### Requirement: Authorization server metadata fallback
When the provider answers the OpenID configuration request with a status other than 200, the system SHALL request the issuer's OAuth 2.0 Authorization Server Metadata, inserting `/.well-known/oauth-authorization-server` between the host and the issuer path. The system SHALL NOT make that request when the first one answers 200, fails without an answer, or times out.

#### Scenario: A missing OpenID configuration falls back to the authorization server metadata
- **WHEN** a caller submits a valid ID token whose `iss` is `https://example.com/issuer1`, the OpenID configuration request answers 404, and the authorization server metadata at `https://example.com/.well-known/oauth-authorization-server/issuer1` names that issuer
- **THEN** the system requests that authorization server metadata
- **AND** the system accepts the token

#### Scenario: A host issuer falls back to the host well-known path
- **WHEN** a caller submits a valid ID token whose `iss` is `https://idp.example.com` and the OpenID configuration request answers 404
- **THEN** the system requests `https://idp.example.com/.well-known/oauth-authorization-server`

### Requirement: Provider metadata content
The system SHALL use the first provider document answered with 200. The system SHALL reject the token as an oauth-provider failure, and SHALL store nothing, when no document is read, when the document's `issuer` is not identical to the token `iss`, or when the document has no `https` `jwks_uri`.

#### Scenario: Both documents missing is rejected
- **WHEN** both the OpenID configuration request and the authorization server metadata request answer 404
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A metadata issuer mismatch is rejected without fallback
- **WHEN** the OpenID configuration answers 200 with `issuer` `https://evil.example` and the token `iss` is `https://accounts.google.com`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system does not request the authorization server metadata
- **AND** the system stores nothing

#### Scenario: A document without jwks_uri is rejected
- **WHEN** the OpenID configuration answers 200 with the token issuer and no `jwks_uri`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

### Requirement: Provider request timeout
The system SHALL give up on each provider request after 5 seconds and SHALL reject the token as an oauth-provider failure, storing nothing.

#### Scenario: A provider that does not answer in time is rejected without fallback
- **WHEN** the OpenID configuration request gets no answer within 5 seconds
- **THEN** the caller receives an oauth-provider failure
- **AND** the system does not request the authorization server metadata
- **AND** the system stores nothing

### Requirement: Provider data is reused
The system SHALL reuse an issuer's metadata for 24 hours and an issuer's signing keys for 1 hour after a successful read, across requests and across running instances of the system. The system SHALL NOT reuse a failed read.

#### Scenario: Two sign-ins within an hour read the provider once
- **WHEN** a caller authenticates with a valid ID token and another caller authenticates with a valid ID token from the same issuer 10 minutes later
- **THEN** the system requests that issuer's metadata once
- **AND** the system requests that issuer's signing keys once

#### Scenario: Another instance reuses the read
- **WHEN** one instance of the system has read an issuer's metadata and keys and a caller authenticates through a second instance within an hour
- **THEN** the second instance requests neither the metadata nor the keys

#### Scenario: A failed read is not reused
- **WHEN** the metadata request for an issuer failed and a caller then submits a valid ID token for that issuer
- **THEN** the system requests the metadata again

#### Scenario: Expired metadata is read again
- **WHEN** an issuer's metadata was read 25 hours ago and a caller submits a valid ID token for that issuer
- **THEN** the system requests the metadata again

### Requirement: Signing key rotation
When a token names a signing key that the reused keys do not contain, the system SHALL request the keys again if the reused keys are at least 30 seconds old and no instance of the system requested them in the last 30 seconds, and SHALL validate the token against the new keys. When the shared store cannot tell whether another instance requested them, the system SHALL NOT request them, and the token SHALL be a key-refresh-unavailable failure. Otherwise the token SHALL be an oauth-provider failure.

#### Scenario: A rotated key is fetched
- **WHEN** the reused keys are 10 minutes old and a caller submits a valid ID token signed with a key the provider published after that read
- **THEN** the system requests the signing keys again
- **AND** the system accepts the token

#### Scenario: Unknown keys are not refetched within 30 seconds
- **WHEN** the reused keys are 5 seconds old and a caller submits an ID token signed with a key they do not contain
- **THEN** the system does not request the signing keys
- **AND** the caller receives an oauth-provider failure

#### Scenario: Unknown keys are not refetched while the shared store is unavailable
- **WHEN** the reused keys are 10 minutes old, the shared store is unavailable, and a caller submits an ID token signed with a key they do not contain
- **THEN** the system does not request the signing keys
- **AND** the caller receives a key-refresh-unavailable failure

### Requirement: Shared store outage
When the shared store for reused provider data is unavailable, the system SHALL read from the provider and SHALL NOT fail the request because of the store, except for the refetch of unknown signing keys that the signing key rotation requirement refuses.

#### Scenario: An unavailable store does not fail sign-in
- **WHEN** the shared store for reused data is unavailable and a caller authenticates with a valid ID token for a linked identity
- **THEN** the system reads the metadata and keys from the provider
- **AND** the result is that user

### Requirement: ID token signature and time
The system SHALL accept an ID token only when its signature validates with one of the issuer's signing keys under an asymmetric algorithm (`RS256`, `RS384`, `RS512`, `PS256`, `PS384`, `PS512`, `ES256`, `ES384`, `ES512`, or `EdDSA`). The token SHALL carry `exp` and `iat` claims. The system SHALL allow 60 seconds of clock difference on the `exp` and `nbf` claims. Any other token SHALL be an oauth-provider failure, and the system SHALL store nothing.

#### Scenario: An invalid signature is rejected
- **WHEN** a caller submits an ID token whose signature does not validate
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A symmetric algorithm is rejected
- **WHEN** a caller submits an ID token signed with `HS256`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: An unsigned token is rejected
- **WHEN** a caller submits an ID token whose algorithm is `none`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: An expired token is rejected
- **WHEN** a caller submits an ID token whose expiration time is 2 minutes in the past
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A token without exp is rejected
- **WHEN** a caller submits an otherwise valid ID token that has no `exp` claim
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A token without iat is rejected
- **WHEN** a caller submits an otherwise valid ID token that has no `iat` claim
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A token within the clock difference is accepted
- **WHEN** a caller authenticates with an otherwise valid ID token whose expiration time is 30 seconds in the past
- **THEN** the token is accepted

#### Scenario: A token not yet valid is rejected
- **WHEN** a caller submits an ID token whose `nbf` is 2 minutes in the future
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

### Requirement: ID token subject
The system SHALL store a `sub` of 1 through 255 ASCII characters other than U+0000 and SHALL reject a token whose `sub` is missing, empty, longer than 255 characters, not ASCII, or contains U+0000, as an oauth-provider failure. The system SHALL store nothing on that failure.

#### Scenario: A subject of 255 characters is stored
- **WHEN** a caller creates a user from a valid ID token whose `sub` is 255 ASCII characters
- **THEN** the stored subject is those 255 characters

#### Scenario: A subject of 256 characters is rejected
- **WHEN** a caller submits an ID token whose `sub` is 256 characters
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A subject with U+0000 is rejected
- **WHEN** a caller submits an ID token whose `sub` is `107691\u000050350`, which contains U+0000
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

#### Scenario: A non-ASCII subject is rejected
- **WHEN** a caller submits an ID token whose `sub` is `usuário`
- **THEN** the caller receives an oauth-provider failure
- **AND** the system stores nothing

### Requirement: One identity per issuer and subject
The system SHALL reject a second user for the same issuer and subject as an oauth-identity-already-used failure and SHALL leave every stored user unchanged.

#### Scenario: The same subject at the same issuer is rejected
- **WHEN** an identity for issuer `https://accounts.google.com` and subject `10769150350006150715113082367` is stored and a caller creates a user from an ID token with that issuer and subject
- **THEN** the caller receives an oauth-identity-already-used failure
- **AND** the stored identity still belongs to the original user

#### Scenario: The same subject at another issuer is stored
- **WHEN** `https://accounts.google.com` and `https://example.com` are configured, a user with email `jsmith@example.com` has an identity for issuer `https://accounts.google.com` and subject `10769150350006150715113082367`, and a caller creates a user from an ID token with issuer `https://example.com`, that same subject, and email `asmith@example.com`
- **THEN** the system stores a second user with email `asmith@example.com`, that issuer, and that subject

### Requirement: One identity per issuer on a user
The system SHALL reject a second identity for the same user and issuer as an oauth-issuer-already-linked failure and SHALL leave the stored identity unchanged.

#### Scenario: A second subject at the same issuer is rejected
- **WHEN** a user has an identity for issuer `https://accounts.google.com` and a caller links an ID token with that issuer and a different subject
- **THEN** the caller receives an oauth-issuer-already-linked failure
- **AND** the stored subject remains the original subject

### Requirement: Set a password
The system SHALL set or replace the password of one stored user and return that user. A user identifier that is not stored SHALL be a user-not-found failure, and the system SHALL store nothing.

#### Scenario: A provider user gains a password
- **WHEN** a stored user has no password and a caller sets the password `correct-horse`
- **THEN** the returned user has a password set
- **AND** the returned user does not contain `correct-horse`
- **AND** the user can sign in with `correct-horse`

#### Scenario: A replacement password supersedes the previous one
- **WHEN** a stored user can sign in with `correct-horse` and a caller sets the password `new-secret`
- **THEN** the user can sign in with `new-secret`
- **AND** the user cannot sign in with `correct-horse`

#### Scenario: A missing user is rejected
- **WHEN** a caller sets a password for an identifier that is not stored
- **THEN** the caller receives a user-not-found failure
- **AND** the system stores nothing

### Requirement: Link an OpenID identity
The system SHALL link the issuer and subject of a valid ID token to one stored user and return that user, whether or not the token email is verified. Linking that same issuer and subject to that user again SHALL leave one identity. An issuer and subject that belong to another user SHALL be an oauth-identity-already-used failure. A user identifier that is not stored SHALL be a user-not-found failure. On either failure the system SHALL store nothing.

#### Scenario: Link a provider to a password user
- **WHEN** a stored user has a password and no OpenID identity and a caller links a valid ID token
- **THEN** the returned user has that issuer and subject
- **AND** a password remains set

#### Scenario: An unverified email still links
- **WHEN** a stored user has no OpenID identity and a caller links a valid ID token whose `email_verified` is boolean false
- **THEN** the returned user has that issuer and subject

#### Scenario: Linking the same identity again keeps one
- **WHEN** a user already has an issuer and subject and a caller links an ID token with that same issuer and subject
- **THEN** the returned user has one identity for that pair

#### Scenario: An identity of another user is rejected
- **WHEN** user A has an identity for issuer `https://accounts.google.com` and subject `10769150350006150715113082367` and a caller links an ID token with that issuer and subject to user B
- **THEN** the caller receives an oauth-identity-already-used failure
- **AND** the identity still belongs to user A
- **AND** user B has no identity for that issuer

#### Scenario: A missing user is rejected
- **WHEN** a caller links an ID token to an identifier that is not stored
- **THEN** the caller receives a user-not-found failure
- **AND** the system stores no identity

### Requirement: Authenticate with a password
The system SHALL return the user when the email and the normalized password match the stored user. An unknown email, a wrong password, and a user with no password SHALL each be an authentication failure, and those failures SHALL be the same failure. The system SHALL store nothing.

#### Scenario: A matching password returns the user
- **WHEN** a caller authenticates email `jsmith@example.com` with the stored password
- **THEN** the result is that user

#### Scenario: Email case does not matter
- **WHEN** the stored email is `jsmith@example.com` and a caller authenticates email `JSmith@Example.com` with the stored password
- **THEN** the result is that user

#### Scenario: An unknown email and a wrong password are the same failure
- **WHEN** a caller authenticates an email that is not stored, and a caller authenticates a stored email with a different password
- **THEN** both callers receive an authentication failure
- **AND** the two failures are the same failure
- **AND** the system stores nothing

#### Scenario: A user without a password fails like a wrong password
- **WHEN** a user created from an ID token has no password and a caller authenticates that user's email with any password
- **THEN** the caller receives an authentication failure
- **AND** the failure is the same failure as a wrong password
- **AND** the system stores nothing

### Requirement: Authenticate with a linked OpenID identity
The system SHALL return the user already linked to the token issuer and subject, without changing the stored email or the stored identities.

#### Scenario: A linked subject returns that user
- **WHEN** a user is linked to issuer `https://accounts.google.com` and subject `10769150350006150715113082367` and a caller authenticates with an ID token for that pair whose email claim is `other@example.com`
- **THEN** the result is that user
- **AND** the stored email is unchanged
- **AND** the user still has one identity for that pair

### Requirement: First OpenID sign-in links by verified email
When the token issuer and subject are not stored, the system SHALL store the identity on the stored user whose email equals the token `email` claim under the email rule, and return that user, only when the token `email_verified` claim is boolean true and that user has no identity at the token issuer. Otherwise the system SHALL return an authentication failure, SHALL store nothing, and SHALL NOT create a user.

#### Scenario: A verified email links a new subject
- **WHEN** a user with email `jsmith@example.com` has no OpenID identity and a caller authenticates with a valid ID token whose subject is new, whose `email` is `jsmith@example.com`, and whose `email_verified` is boolean true
- **THEN** the result is that user
- **AND** the user has that issuer and subject

#### Scenario: A verified email in another case links
- **WHEN** a user with email `jsmith@example.com` has no OpenID identity and a caller authenticates with a valid ID token whose subject is new, whose `email` is `JSmith@Example.com`, and whose `email_verified` is boolean true
- **THEN** the result is that user
- **AND** the user has that issuer and subject

#### Scenario: A new subject with no user does not create one
- **WHEN** no user has the token email and no identity has the token issuer and subject
- **THEN** the caller receives an authentication failure
- **AND** the system stores no user

#### Scenario: An unverified email does not link
- **WHEN** a user has the token email and the token `email_verified` claim is not boolean true
- **THEN** the caller receives an authentication failure
- **AND** the system stores no identity

#### Scenario: A token without an email does not link
- **WHEN** the token issuer and subject are new and the token has no `email` claim
- **THEN** the caller receives an authentication failure
- **AND** the system stores nothing

#### Scenario: A user with another subject at that issuer does not link
- **WHEN** a user with email `jsmith@example.com` has an identity for issuer `https://accounts.google.com` and subject `111` and a caller authenticates with a valid ID token from that issuer whose subject is `222`, whose `email` is `jsmith@example.com`, and whose `email_verified` is boolean true
- **THEN** the caller receives an authentication failure
- **AND** the stored subject remains `111`

### Requirement: Concurrent first OpenID sign-ins
Two concurrent sign-ins with the same new issuer and subject SHALL store one identity and SHALL both return the same user.

#### Scenario: Concurrent first sign-ins link once
- **WHEN** a user with email `jsmith@example.com` has no OpenID identity and two callers authenticate at the same time with valid ID tokens for the same new issuer and subject, each with that verified email
- **THEN** both results are that user
- **AND** the user has one identity for that pair

### Requirement: Find a user
The system SHALL return the stored user that matches every supplied criterion, an identifier, an email, or both, using the stored lowercase email. A find with no criterion, or with criteria that no single stored user matches, SHALL return no user.

#### Scenario: Find by identifier
- **WHEN** a caller finds a stored user by its identifier
- **THEN** the result is that user

#### Scenario: Find by email ignores case
- **WHEN** the stored email is `jsmith@example.com` and a caller finds `JSmith@Example.com`
- **THEN** the result is that user

#### Scenario: An unknown user returns no user
- **WHEN** a caller finds an identifier that is not stored
- **THEN** the result contains no user

#### Scenario: Criteria of two different users return no user
- **WHEN** user A has email `jsmith@example.com` and a caller finds by user B's identifier and email `jsmith@example.com`
- **THEN** the result contains no user

#### Scenario: No criterion returns no user
- **WHEN** a caller finds with neither an identifier nor an email
- **THEN** the result contains no user

### Requirement: Writes keep the identity of a user
Setting a password and linking an identity SHALL NOT change a user's identifier or email. A write that returns a user SHALL return the values that write stored. A read that overlaps another caller's write SHALL return either the values before that write or the values after it.

#### Scenario: The identifier survives a password change
- **WHEN** a caller replaces the password of a stored user and then finds that user by its identifier
- **THEN** the identifier and email are the original values

#### Scenario: A link returns the new identity
- **WHEN** a caller links an ID token to a stored user
- **THEN** the returned user already contains that issuer and subject
