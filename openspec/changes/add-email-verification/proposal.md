# Proposal

## Why

A user who signs up with an email and a password has proven nothing about that email. Anyone can register someone else's address, and the system would later send account mail to a person who never asked for it. A provider sign-up already proves the email, because the ID token must carry `email_verified` true. A password sign-up must prove it too, by a link sent to that address, before the account can be used.

## What Changes

- A user now records whether its email is verified. A user created from an ID token starts verified. A user created with a password starts unverified, by any caller, internal gRPC included.
- Creating a user with a password issues a verification token and sends one mail to the stored email, through the mail application's exported `SendMailCommand`. The mail carries a link to the verification page: the configured page URL with a `token` query parameter. The page is a frontend route that does not exist yet. It reads `token` and calls the HTTP API.
- A token is 32 random bytes in base64url, expires 24 hours after it is issued, and is stored only as a hash. A user has at most one live token: issuing a new one replaces the previous link. Verifying with the current token marks the email verified and makes the token unusable.
- Sign-in refuses a user whose email is not verified, with a new email-not-verified failure, by password and by a linked provider identity. A password sign-in reports it only after the password matches, so the failure reveals nothing to someone without the password.
- A provider sign-in whose ID token proves the stored email of an unverified user takes that account over: it marks the email verified, removes the password and any pending token, and links the identity, in one step. Whoever registered the address first chose that password without proving the email, so it never survives the real owner's proof.
- Mail that cannot be handed over does not undo the sign-up. The user exists unverified and asks for a new mail.
- The HTTP API gains two REST operations, both anonymous and both limited per client address: `POST /v1/email-verifications` with `{ "token" }` verifies an email and answers 204, and `POST /v1/email-verification-requests` with `{ "email" }` sends a new verification mail when that email belongs to an unverified user and answers 202 in every case. The request operation is also limited per email, so it cannot flood an inbox. The token travels in a body, not in a URL the API serves, so a request that changes state is never a `GET` and the token does not land in access logs.
- The user representation, over HTTP and gRPC, gains `emailVerified`.
- The gRPC service gains `VerifyEmail` for internal callers. The HTTP API keeps calling the auth application in its own process, as it does for sign-up and sign-in. It does not call the gRPC service.
- The stored email rule becomes the mail delivery address rule plus a domain name with a dot, so every email the system stores can be mailed. The rule moves out of the mail package into a small shared library that both applications use, which settles the open question the mail delivery change left.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `user`: email verification state, the verification mail, verifying with a token, requesting a new mail, refusing unverified sign-ins, linking only to verified users, the stored email rule, and the verification page configuration.
- `user-http-api`: the two new operations, their request shape, limits, and failure codes, `emailVerified` in the user representation, and the unverified sign-in failure.

## Impact

- `@pimiento/backend-auth-application` (`packages/backend/apps/auth/application`) owns the concept. It gains a Prisma migration that adds the verified flag and a token table, the commands, handlers, and errors for issuing and verifying a token, new input port methods, a token generator, the mail content builder, three attempt actions, and `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL`. It depends on `@pimiento/backend-mail-application`, which never depends on auth.
- New library `@pimiento/backend-email-address` (`packages/backend/libraries/email-address`) holds the address rule that `@pimiento/backend-mail-application` keeps internal today. Mail and auth both depend on it.
- `@pimiento/backend-auth-user-grpc` gains `VerifyEmail` and `email_verified` on the user message.
- `@pimiento/backend-auth-grcp` and `@pimiento/backend-http-service` load the mail container modules and read the `PIMIENTO_MAIL_*` variables and the new auth variable, as `docs/architecture/cqrs.md` requires of a service whose application sends to another.
- `@pimiento/backend-http` gains the two operations, their schemas, the new failure codes, and `emailVerified`.
- Existing users: a user with a provider identity and no password becomes verified. Every user with a password becomes unverified, because an identity linked to a password user later never proved the stored email. Such a user requests a new mail, or signs in with a provider that proves the email, which removes the password.
- No frontend page, no session, no email change, no password reset, and no removal of unverified accounts. Mail is English only.
