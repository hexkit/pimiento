# user Specification

## Purpose

Records the users who can sign in, each with an email and at least one role, by a password, an OpenID provider, or both.

## Requirements

### Requirement: User result
The system SHALL return a user as its identifier, email, roles, whether a password is set, whether its email is verified, and each linked OpenID identity as its issuer and subject.

#### Scenario: A returned user omits secrets and timestamps
- **WHEN** a caller creates or finds a user
- **THEN** the result contains that identifier, email, roles, whether a password is set, whether the email is verified, and each issuer and subject
- **AND** the result does not include the password, the password hash, an ID token, a verification token, a created time, or an updated time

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
The system SHALL remove leading and trailing spaces and store the remaining email in lowercase. It SHALL accept only an email that is then a valid recipient address under the mail delivery rules, that mail delivery can carry, and whose domain is a domain name with at least one dot. Any other email SHALL be an invalid-user failure, and the system SHALL store no user.

#### Scenario: Mixed case is stored in lowercase
- **WHEN** a caller creates a user with email `JSmith@Example.com`
- **THEN** the stored email is `jsmith@example.com`

#### Scenario: Surrounding spaces are removed
- **WHEN** a caller creates a user with email ` jsmith@example.com `
- **THEN** the stored email is `jsmith@example.com`

#### Scenario: A quoted local part is accepted
- **WHEN** a caller creates a user with email `"j smith"@example.com`
- **THEN** the stored email is `"j smith"@example.com`

#### Scenario: An internationalized address is accepted
- **WHEN** a caller creates a user with email `añá@Jõgeva.ee`
- **THEN** the stored email is `añá@jõgeva.ee`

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

#### Scenario: Two dots in a row are rejected
- **WHEN** a caller creates a user with email `j..smith@example.com`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An email whose domain has no dot is rejected
- **WHEN** a caller creates a user with email `jsmith@example`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An address literal is rejected
- **WHEN** a caller creates a user with email `jsmith@[192.0.2.1]`
- **THEN** the caller receives an invalid-user failure
- **AND** the system stores no user

#### Scenario: An address mail delivery cannot carry is rejected
- **WHEN** a caller creates a user with email `"j<smith>"@example.com`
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
The system SHALL store one user from an email, a password, and roles, assign a new UUID version 4, and record that a password is set and that the email is not verified. The stored password SHALL NOT equal the submitted password. The user SHALL have no OpenID identity. The system SHALL then send the verification mail to that user.

#### Scenario: Create with a password
- **WHEN** a caller creates a user with email `jsmith@example.com`, password `correct-horse`, and role member
- **THEN** the system stores that one user
- **AND** the identifier is a new UUID version 4
- **AND** a password is set
- **AND** the email is not verified
- **AND** the stored password is not `correct-horse`
- **AND** the user has no OpenID identity
- **AND** the system sends one verification mail to `jsmith@example.com`

#### Scenario: An internal caller's user is verified the same way
- **WHEN** an internal caller creates a user with the roles admin and member and a password
- **THEN** the email is not verified
- **AND** the system sends one verification mail to that email

#### Scenario: A refused create sends no mail
- **WHEN** a caller creates a user with an email that is already stored
- **THEN** the caller receives an email-already-used failure
- **AND** the system sends no mail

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
The system SHALL store one user from a valid ID token and roles, assign a new UUID version 4, store no password, and record that the email is verified. The email SHALL be the token `email` claim under the email rule. The identity issuer SHALL be the token `iss` claim and the subject SHALL be the token `sub` claim. The system SHALL send no verification mail.

#### Scenario: Create from a verified ID token
- **WHEN** a caller creates a user with role member from an ID token whose `iss` is `https://accounts.google.com`, whose `sub` is `10769150350006150715113082367`, whose `email` is `JSmith@Example.com`, and whose `email_verified` is boolean true
- **THEN** the system stores one user with email `jsmith@example.com` and role member
- **AND** the identifier is a new UUID version 4
- **AND** no password is set
- **AND** the email is verified
- **AND** the user has one identity with that issuer and that subject
- **AND** the system sends no mail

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
The system SHALL return the user when the email and the normalized password match the stored user and the email is verified. An unknown email, a wrong password, and a user with no password SHALL each be an authentication failure, and those failures SHALL be the same failure. A matching password for a user whose email is not verified SHALL be an email-not-verified failure. The system SHALL store nothing.

#### Scenario: A matching password returns the user
- **WHEN** a caller authenticates email `jsmith@example.com`, whose email is verified, with the stored password
- **THEN** the result is that user

#### Scenario: Email case does not matter
- **WHEN** the stored email is `jsmith@example.com`, it is verified, and a caller authenticates email `JSmith@Example.com` with the stored password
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

#### Scenario: An unverified email is refused after the password matches
- **WHEN** the email `jsmith@example.com` is not verified and a caller authenticates it with the stored password
- **THEN** the caller receives an email-not-verified failure
- **AND** the system stores nothing

#### Scenario: An unverified email with a wrong password is an authentication failure
- **WHEN** the email `jsmith@example.com` is not verified and a caller authenticates it with a different password
- **THEN** the caller receives the same authentication failure as a wrong password

### Requirement: Authenticate with a linked OpenID identity
The system SHALL return the user already linked to the token issuer and subject, without changing the stored email or the stored identities, when that user's email is verified. When it is not verified, the system SHALL apply the unverified account takeover rule when the token proves the stored email, and SHALL otherwise return an email-not-verified failure and store nothing.

#### Scenario: A linked subject returns that user
- **WHEN** a user whose email is verified is linked to issuer `https://accounts.google.com` and subject `10769150350006150715113082367` and a caller authenticates with an ID token for that pair whose email claim is `other@example.com`
- **THEN** the result is that user
- **AND** the stored email is unchanged
- **AND** the user still has one identity for that pair

#### Scenario: A linked user with an unverified email is refused
- **WHEN** a user whose email is not verified had an identity linked by an internal caller and a caller authenticates with an ID token for that identity whose `email` is another address
- **THEN** the caller receives an email-not-verified failure
- **AND** the email is still not verified

### Requirement: First OpenID sign-in links by verified email
When the token issuer and subject are not stored, the system SHALL store the identity on the stored user whose email equals the token `email` claim under the email rule, and return that user, only when the token `email_verified` claim is boolean true and that user has no identity at the token issuer. An unverified user SHALL be taken over under the unverified account takeover rule. Otherwise the system SHALL return an authentication failure, SHALL store nothing, and SHALL NOT create a user.

#### Scenario: A verified email links a new subject
- **WHEN** a user with the verified email `jsmith@example.com` has no OpenID identity and a caller authenticates with a valid ID token whose subject is new, whose `email` is `jsmith@example.com`, and whose `email_verified` is boolean true
- **THEN** the result is that user
- **AND** the user has that issuer and subject

#### Scenario: A verified email in another case links
- **WHEN** a user with the verified email `jsmith@example.com` has no OpenID identity and a caller authenticates with a valid ID token whose subject is new, whose `email` is `JSmith@Example.com`, and whose `email_verified` is boolean true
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
- **WHEN** a user with the verified email `jsmith@example.com` has an identity for issuer `https://accounts.google.com` and subject `111` and a caller authenticates with a valid ID token from that issuer whose subject is `222`, whose `email` is `jsmith@example.com`, and whose `email_verified` is boolean true
- **THEN** the caller receives an authentication failure
- **AND** the stored subject remains `111`

### Requirement: Concurrent first OpenID sign-ins
Two concurrent sign-ins with the same new issuer and subject SHALL store one identity and SHALL both return the same user.

#### Scenario: Concurrent first sign-ins link once
- **WHEN** a user with email `jsmith@example.com` has no OpenID identity and two callers authenticate at the same time with valid ID tokens for the same new issuer and subject, each with that verified email
- **THEN** both results are that user
- **AND** the user has one identity for that pair

### Requirement: Find a user
The system SHALL return the stored user that matches every supplied criterion, an identifier, an email, or both, using the stored lowercase email. A find with criteria that no single stored user matches SHALL return no user. A find with no criterion SHALL restrict nothing: it returns any stored user, so a caller SHALL supply at least one criterion.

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

#### Scenario: No criterion restricts nothing
- **WHEN** users are stored and a caller finds one user with neither an identifier nor an email
- **THEN** the result is one of the stored users

### Requirement: Writes keep the identity of a user
Setting a password and linking an identity SHALL NOT change a user's identifier or email. A write that returns a user SHALL return the values that write stored. A read that overlaps another caller's write SHALL return either the values before that write or the values after it.

#### Scenario: The identifier survives a password change
- **WHEN** a caller replaces the password of a stored user and then finds that user by its identifier
- **THEN** the identifier and email are the original values

#### Scenario: A link returns the new identity
- **WHEN** a caller links an ID token to a stored user
- **THEN** the returned user already contains that issuer and subject

### Requirement: Unverified account takeover
When an OpenID sign-in token has an `email_verified` claim of boolean true and an `email` claim that equals the stored email of an unverified user under the email rule, the system SHALL mark that email verified, remove the user's password and verification token, and keep the token identity on that user, all in one step, and return the user. A password chosen by whoever registered the email first SHALL NOT survive the owner's proof.

#### Scenario: A stored user with an unverified email is taken over
- **WHEN** a user with email `jsmith@example.com` signed up with a password and has not verified it, and a caller authenticates with a valid ID token whose subject is new, whose `email` is `jsmith@example.com`, and whose `email_verified` is boolean true
- **THEN** the result is that user
- **AND** the user has that issuer and subject
- **AND** the email is verified
- **AND** the user has no password
- **AND** a password sign-in with the password chosen at sign-up is an authentication failure

#### Scenario: A linked user whose email the token proves is taken over
- **WHEN** a user with the unverified email `jsmith@example.com` and a password had an identity linked by an internal caller, and a caller authenticates with an ID token for that identity whose `email` is `jsmith@example.com` and whose `email_verified` is boolean true
- **THEN** the result is that user
- **AND** the email is verified
- **AND** the user has no password

### Requirement: Verification mail
The verification mail SHALL go to the user's stored email with the subject `Verify your email address`, a text body, and an HTML body. Both bodies SHALL contain the verification link and SHALL say that it expires in 24 hours.

#### Scenario: The mail carries the link
- **WHEN** the system sends the verification mail to `jsmith@example.com`
- **THEN** one mail goes to `jsmith@example.com` with the subject `Verify your email address`
- **AND** its text body and its HTML body each contain the verification link

### Requirement: Verification link
The verification link SHALL be the configured verification page URL with one `token` query parameter whose value is a new verification token. A token SHALL be 43 characters from the base64url alphabet, made from 32 random bytes. The system SHALL NOT store the token itself.

#### Scenario: The link points to the verification page
- **WHEN** the verification page URL is `https://app.example.com/verify-email` and the system sends a verification mail
- **THEN** the link is `https://app.example.com/verify-email?token=` followed by 43 base64url characters

#### Scenario: Two mails carry different tokens
- **WHEN** the system sends two verification mails
- **THEN** the two tokens differ

### Requirement: One live verification token
A user SHALL have at most one verification token that can verify its email. Issuing a token SHALL make every earlier token of that user unusable. A token SHALL expire 24 hours after it is issued.

#### Scenario: A new mail replaces the previous link
- **WHEN** a user received a verification mail and then requests a new one
- **THEN** the token of the first mail cannot verify the email
- **AND** the token of the second mail can

#### Scenario: An expired token cannot verify
- **WHEN** a token was issued 24 hours and 1 second ago
- **THEN** that token cannot verify the email

### Requirement: Verify an email
The system SHALL mark the email of a token's user verified when the token is that user's live token and has not expired, and SHALL make that token unusable. Any other token SHALL be an invalid-verification-token failure, and the system SHALL store nothing.

#### Scenario: A live token verifies the email
- **WHEN** a user's email is not verified and a caller verifies with that user's live token
- **THEN** the email is verified
- **AND** the user can sign in with the password

#### Scenario: A token works once
- **WHEN** a caller verified an email with a token and a caller verifies with the same token again
- **THEN** the caller receives an invalid-verification-token failure

#### Scenario: An unknown token is rejected
- **WHEN** a caller verifies with 43 base64url characters that no mail carried
- **THEN** the caller receives an invalid-verification-token failure
- **AND** the system stores nothing

#### Scenario: A malformed token is rejected
- **WHEN** a caller verifies with a token of 42 characters
- **THEN** the caller receives an invalid-verification-token failure
- **AND** the system stores nothing

#### Scenario: Concurrent verifications with one token verify once
- **WHEN** two callers verify with the same live token at the same time
- **THEN** one caller succeeds
- **AND** the other receives an invalid-verification-token failure

### Requirement: Request a new verification mail
When a caller requests a verification mail for an email, the system SHALL issue a new token and send the verification mail when a stored user has that email under the email rule and that email is not verified. Otherwise it SHALL send nothing. The caller SHALL receive the same result in every case.

#### Scenario: An unverified user gets a new mail
- **WHEN** the email `jsmith@example.com` is not verified and a caller requests a verification mail for `JSmith@Example.com`
- **THEN** the system sends one verification mail to `jsmith@example.com`

#### Scenario: A verified user gets no mail
- **WHEN** the email `jsmith@example.com` is verified and a caller requests a verification mail for it
- **THEN** the system sends no mail
- **AND** the caller receives the same result as for an unverified user

#### Scenario: An unknown email gets no mail
- **WHEN** no user has the email `nobody@example.com` and a caller requests a verification mail for it
- **THEN** the system sends no mail
- **AND** the caller receives the same result as for an unverified user

### Requirement: Mail failures keep the user
When the verification mail cannot be handed over because the mail server is unavailable or refuses it, creating a user SHALL still succeed with the user unverified, and requesting a new mail SHALL still return its usual result. The token issued for that mail SHALL stay the live token.

#### Scenario: Sign-up succeeds while the mail server is down
- **WHEN** the mail server is unavailable and a caller creates a user with a password
- **THEN** the system stores that user with an unverified email
- **AND** the caller receives the created user

### Requirement: Verification page configuration
The system SHALL read the verification page URL from the environment. It SHALL refuse to start when the URL is missing, is not an `https` URL, or an `http` URL whose host is `localhost` or `127.0.0.1`, or carries a query, a fragment, a user, or a password. The startup error SHALL name the variable and SHALL NOT contain the value.

#### Scenario: A page URL with a path starts
- **WHEN** the verification page URL is `https://app.example.com/verify-email`
- **THEN** the system starts

#### Scenario: A local http page URL starts
- **WHEN** the verification page URL is `http://localhost:5173/verify-email`
- **THEN** the system starts

#### Scenario: A page URL with a query stops startup
- **WHEN** the verification page URL is `https://app.example.com/verify-email?lang=en`
- **THEN** the system does not start
- **AND** the startup error names the verification page URL variable

#### Scenario: A remote http page URL stops startup
- **WHEN** the verification page URL is `http://app.example.com/verify-email`
- **THEN** the system does not start

### Requirement: Request a password reset
When a caller requests a password reset for an email, the system SHALL issue a new reset token and send the reset mail when a stored user has that email under the email rule, whether or not that email is verified and whether or not the user has a password. Otherwise it SHALL send nothing. The caller SHALL receive the same result in every case.

#### Scenario: A stored user gets a reset mail
- **WHEN** a user has the verified email `jsmith@example.com` and a caller requests a password reset for `JSmith@Example.com`
- **THEN** the system sends one reset mail to `jsmith@example.com`

#### Scenario: An unverified user gets a reset mail
- **WHEN** a user signed up with the email `jsmith@example.com` and a password and has not verified it, and a caller requests a password reset for it
- **THEN** the system sends one reset mail to `jsmith@example.com`

#### Scenario: A user without a password gets a reset mail
- **WHEN** a user signed up with an ID token for `jsmith@example.com` and has no password, and a caller requests a password reset for it
- **THEN** the system sends one reset mail to `jsmith@example.com`

#### Scenario: An unknown email gets no mail
- **WHEN** no user has the email `nobody@example.com` and a caller requests a password reset for it
- **THEN** the system sends no mail
- **AND** the caller receives the same result as for a stored user

### Requirement: Password reset mail
The reset mail SHALL go to the user's stored email with the subject `Reset your password`, a text body, and an HTML body. Both bodies SHALL contain the reset link, SHALL say that it expires in 1 hour, and SHALL say that the password stays unchanged when the reader ignores the mail.

#### Scenario: The mail carries the link
- **WHEN** the system sends the reset mail to `jsmith@example.com`
- **THEN** one mail goes to `jsmith@example.com` with the subject `Reset your password`
- **AND** its text body and its HTML body each contain the reset link

### Requirement: Password reset link
The reset link SHALL be the configured reset page URL with one `token` query parameter whose value is a new reset token. A reset token SHALL be 43 characters from the base64url alphabet, made from 32 random bytes. The system SHALL NOT store the token itself.

#### Scenario: The link points to the reset page
- **WHEN** the reset page URL is `https://app.example.com/reset-password` and the system sends a reset mail
- **THEN** the link is `https://app.example.com/reset-password?token=` followed by 43 base64url characters

#### Scenario: Two mails carry different tokens
- **WHEN** the system sends two reset mails
- **THEN** the two tokens differ

### Requirement: One live password reset token
A user SHALL have at most one reset token that can reset its password. Issuing a reset token SHALL make every earlier reset token of that user unusable. A reset token SHALL expire 1 hour after it is issued. Reset tokens and verification tokens SHALL NOT replace each other.

#### Scenario: A new mail replaces the previous link
- **WHEN** a user received a reset mail and then requests a new one
- **THEN** the token of the first mail cannot reset the password
- **AND** the token of the second mail can

#### Scenario: An expired token cannot reset
- **WHEN** a reset token was issued 1 hour and 1 second ago
- **THEN** that token cannot reset the password

#### Scenario: A reset request keeps the verification link
- **WHEN** an unverified user received a verification mail and then requests a password reset
- **THEN** the token of the verification mail can still verify the email

### Requirement: Reset a password
When a caller resets with a user's live, unexpired reset token and a password that meets the password rules, the system SHALL, in one step, replace or set that user's password, mark the email verified, make the reset token unusable, and make any verification token unusable. Any other token SHALL be an invalid-password-reset-token failure, and the system SHALL store nothing.

#### Scenario: A reset replaces the password
- **WHEN** a user can sign in with `correct-horse` and a caller resets with that user's live reset token and the password `new-secret`
- **THEN** the user can sign in with `new-secret`
- **AND** the user cannot sign in with `correct-horse`

#### Scenario: A reset gives a password to a user without one
- **WHEN** a user has no password and a caller resets with that user's live reset token and the password `new-secret`
- **THEN** the user has a password set
- **AND** the user can sign in with `new-secret`

#### Scenario: A reset verifies the email and removes a squatter's password
- **WHEN** someone signed up with the email `jsmith@example.com` and the password `squatter-pass` without verifying it, and a caller resets with the live reset token mailed to `jsmith@example.com` and the password `owner-pass`
- **THEN** the email is verified
- **AND** a password sign-in with `owner-pass` returns the user
- **AND** a password sign-in with `squatter-pass` is an authentication failure
- **AND** the token of the earlier verification mail cannot verify the email

#### Scenario: A token works once
- **WHEN** a caller reset a password with a token and a caller resets with the same token again
- **THEN** the caller receives an invalid-password-reset-token failure

#### Scenario: An unknown token is rejected
- **WHEN** a caller resets with 43 base64url characters that no mail carried
- **THEN** the caller receives an invalid-password-reset-token failure
- **AND** the system stores nothing

#### Scenario: A malformed token is rejected
- **WHEN** a caller resets with a token of 42 characters
- **THEN** the caller receives an invalid-password-reset-token failure
- **AND** the system stores nothing

#### Scenario: Concurrent resets with one token reset once
- **WHEN** two callers reset with the same live token at the same time
- **THEN** one caller succeeds
- **AND** the other receives an invalid-password-reset-token failure

### Requirement: A refused new password keeps the reset token
A reset whose password breaks the password normalization or length rules SHALL be an invalid-user failure. The system SHALL store nothing, and the reset token SHALL stay live.

#### Scenario: A short password leaves the token usable
- **WHEN** a caller resets with a user's live reset token and a password of 7 code points
- **THEN** the caller receives an invalid-user failure
- **AND** the stored password is unchanged
- **AND** the same token can then reset the password to `new-secret`

### Requirement: Reset mail failures keep the request
When the reset mail cannot be handed over because the mail server is unavailable or refuses it, requesting a reset SHALL still return its usual result. The token issued for that mail SHALL stay the live reset token.

#### Scenario: A request succeeds while the mail server is down
- **WHEN** the mail server is unavailable and a caller requests a password reset for a stored email
- **THEN** the caller receives the usual result

### Requirement: Password reset page configuration
The system SHALL read the reset page URL from the environment. It SHALL refuse to start when the URL is missing, is not an `https` URL, or an `http` URL whose host is `localhost` or `127.0.0.1`, or carries a query, a fragment, a user, or a password. The startup error SHALL name the variable and SHALL NOT contain the value.

#### Scenario: A page URL with a path starts
- **WHEN** the reset page URL is `https://app.example.com/reset-password`
- **THEN** the system starts

#### Scenario: A local http page URL starts
- **WHEN** the reset page URL is `http://localhost:5173/reset-password`
- **THEN** the system starts

#### Scenario: A missing page URL stops startup
- **WHEN** the reset page URL is not set
- **THEN** the system does not start
- **AND** the startup error names the reset page URL variable

#### Scenario: A page URL with credentials stops startup
- **WHEN** the reset page URL is `https://user:secret@app.example.com/reset-password`
- **THEN** the system does not start
- **AND** the startup error does not contain `secret`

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
Each self-service gRPC request SHALL name the end user's client address, and each configured attempt limit per client address SHALL count that address.

#### Scenario: The named client address is counted
- **WHEN** the sign-up count is 10 and an internal caller has sent 10 sign-ups within the current hour, each naming the client address `203.0.113.7`, and sends another naming it
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`
- **AND** the system stores no user

### Requirement: Attempt limit configuration
The system SHALL read the count of each self-service attempt limit from its own optional environment variable. The window of each limit SHALL be fixed and not configurable: 15 minutes for the sign-in limits, and one hour for every other limit.

#### Scenario: A configured count limits its attempts
- **WHEN** the sign-up count is 10 and a client address has sent 10 sign-ups within the current hour and sends another
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`

#### Scenario: Every limit has its own variable
- **WHEN** an operator configures the system
- **THEN** there is one variable each for email verifications per client address, verification mail requests per client address and per email, password resets per client address, password reset requests per client address and per email, password sign-ins per email, sign-ins per client address, and sign-ups per client address

### Requirement: Attempt limit count values
A set count SHALL be an integer from 1 through 1000000. The system SHALL refuse to start with any other value, and the startup error SHALL name the variable. A blank count SHALL be unset.

#### Scenario: A blank count is unset
- **WHEN** the password sign-in count is an empty string
- **THEN** the system starts with that limit off

#### Scenario: A zero count stops startup
- **WHEN** the password sign-in count is `0`
- **THEN** the system does not start
- **AND** the startup error names the password sign-in count variable

### Requirement: Unset attempt limits are off
An unset count SHALL turn its limit off: the system SHALL neither count those attempts nor read or write the attempt store for them, and SHALL log a warning at startup that names the variable.

#### Scenario: An unset count does not limit
- **WHEN** the sign-up count is unset and a client address has sent 10 sign-ups within the current hour and sends another
- **THEN** the system signs the user up

#### Scenario: An unset count does not need the attempt store
- **WHEN** the sign-up count is unset, the attempt store cannot be reached, and a caller signs up a user
- **THEN** the system signs the user up

#### Scenario: Each unset count is logged at startup
- **WHEN** the system starts with the sign-up count unset and every other count set
- **THEN** the system starts
- **AND** it logs one warning naming the sign-up count variable
