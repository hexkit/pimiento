# Spec Delta

## ADDED Requirements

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
