# Spec Delta

## MODIFIED Requirements

### Requirement: User result
The system SHALL return a user as its identifier, email, roles, whether a password is set, whether its email is verified, and each linked OpenID identity as its issuer and subject.

#### Scenario: A returned user omits secrets and timestamps
- **WHEN** a caller creates or finds a user
- **THEN** the result contains that identifier, email, roles, whether a password is set, whether the email is verified, and each issuer and subject
- **AND** the result does not include the password, the password hash, an ID token, a verification token, a created time, or an updated time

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

## ADDED Requirements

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
