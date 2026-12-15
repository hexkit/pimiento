# Design

## Context

`@pimiento/backend-auth-application` stores an optional `PasswordCredential` per user, a verified flag, and one live `EmailVerificationToken`. The public HTTP service drives it through `UserSelfServiceInputPort`, in its own process. The internal gRPC service drives it through `UserManagementInputPort`, and its `SetUserPassword` RPC is the only way to change a password today.

Email verification already has the parts a reset needs: a mailed 32-byte token stored as a SHA-256 hash, a page URL from the environment, a mail builder, and per-address and per-email attempt limits in Redis. The verification design left one open question: how an owner without a provider recovers an email a squatter registered with a password. A reset answers it.

## Goals / Non-Goals

**Goals:**

- Let an anonymous caller request a reset mail for an email without learning anything about the account.
- Replace or set a user's password from a live reset token, once, within 1 hour.
- Verify the email in the same step, so a squatter's password never survives the owner's reset.
- Honor a reset for an unverified user and for a user without a password.

**Non-Goals:**

- The frontend page. The link points to a configured URL, and the page reads `token`, asks for the new password, and calls `POST /v1/password-resets`.
- Sessions. A reset does not sign the user in.
- Changing a password with the current password. It waits for sessions, so that the API does not gain a second operation that takes a password with an email.
- A mail that confirms a password was reset.
- A gRPC RPC for a reset. Internal callers keep `SetUserPassword`, which does not verify the email.
- Localized mail content. The mail is English.

## Decisions

### One rule for mailed tokens

A reset token has the same shape and storage as a verification token. Only its lifetime differs. Two copies of the check and the hash would drift, so they become one rule before the reset uses them:

- `EmailVerificationService` becomes `EmailLinkTokenService` (`src/users/domain/services`), with `isWellFormedToken(token)` and `hashToken(token)` unchanged, and two lifetimes with explicit names: `verificationExpiresAtFrom(issuedAt)`, which is `issuedAt` plus 24 hours, and `passwordResetExpiresAtFrom(issuedAt)`, which is `issuedAt` plus 1 hour.
- `EmailVerificationTokenGenerator` becomes `EmailLinkTokenGenerator` (`src/users/application/services`), unchanged.
- The private HTML escaping of `EmailVerificationMailBuilder` moves to an `escapeHtml` calculation under `src/users/application/calculations`, which both mail builders call.
- `EmailVerificationMailContent` becomes `AccountMailContent`, the `{ html, subject, text }` both builders return.

The verification behavior does not change. Its specs pass with the new names.

A reset link is shorter-lived than a verification link because it grants a credential. One hour covers a mail that arrives late.

### Persistence

```prisma
model User {
  // existing fields
  passwordResetToken PasswordResetToken?
}

model PasswordResetToken {
  userId    String   @id @db.Uuid
  tokenHash String   @unique @db.Char(64)
  expiresAt DateTime @db.Timestamptz(3)
  user      User     @relation(fields: [userId], references: [id])
}
```

The row's key is the user id, so a user has one reset token at most and issuing a new one replaces the old one. It is a separate table from `EmailVerificationToken`, so requesting a reset never cancels a verification link, and the other way round.

`UserPersistenceOutputPort` gains:

- `replacePasswordResetToken(userId, tokenHash, expiresAt): Promise<void>` upserts the row. A missing user throws `UserNotFoundError`, from the foreign key error `P2003`.
- `resetPassword(tokenHash, passwordHash, now): Promise<boolean>` runs one transaction:
  1. Reads the row by `tokenHash`. When there is none, or `expiresAt` is not after `now`, it returns false.
  2. Deletes by `tokenHash` with `deleteMany`. A count of 0 means a concurrent reset won, so it returns false.
  3. Upserts the user's `PasswordCredential` with `passwordHash`.
  4. Sets the user's `emailVerified` to true.
  5. Deletes the user's `EmailVerificationToken` with `deleteMany`.
  6. Returns true.

Under read committed, the second of two concurrent deletes waits for the first and then deletes nothing, as in `verifyEmail`, so one token resets once.

A reset leaves linked identities in place. A self-service link needs a provider-verified email that equals the stored one, so an identity on an unverified account was linked by a trusted internal caller.

A reset racing a provider takeover ends with the owner in control either way. When the reset commits first, the takeover finds the user verified and only links the identity, and the new password stays. When the takeover commits first, the reset sets the password the owner chose.

### Commands and handlers

Both commands use `SyncTransportDeclaration`.

`IssuePasswordResetCommand` (`auth.user.issuePasswordReset`) carries `userId` and `token`. Its handler:

1. Throws `UserNotFoundError` for a malformed id without reading.
2. Calls `replacePasswordResetToken(userId, hashToken(token), passwordResetExpiresAtFrom(new Date()))`. A missing user propagates as `UserNotFoundError`.

It does not look at the verified flag or the password, because a reset serves both unverified users and users without a password.

`ResetPasswordCommand` (`auth.user.resetPassword`) carries `token` and `password`. Its handler:

1. Throws `PasswordResetTokenInvalidError` when the token is not well formed, without reading.
2. Normalizes the password with `UserService.normalizePassword` and throws `UserInvalidError` when `isValidPassword` is false, without reading. The token stays live, so the page can ask again.
3. Hashes the password with `PasswordHasherOutputPort`.
4. Throws `PasswordResetTokenInvalidError` when `resetPassword(hashToken(token), passwordHash, new Date())` returns false.

The hash runs before the store learns whether the token is live, so every reset attempt with a well-formed token costs one password hash. The per-address limit bounds that cost.

### The reset mail

`PasswordResetMailBuilder` (`src/users/application/builders`) implements `Builder<AccountMailContent, [string]>` from `@pimiento/backend-patterns`. It injects `EnvironmentService` and returns, for a token:

- The link `new URL(passwordResetUrl)` with `searchParams.set('token', token)`.
- The subject `Reset your password`.
- A text body that says to open the link to choose a new password, that the link expires in 1 hour, and that a reader who did not ask can ignore the mail and their password stays unchanged.
- An HTML body that says the same with the link in an `<a href>`. Every interpolated value goes through `escapeHtml`.

### Input port

`UserSelfServiceInputPort` gains a private `#startPasswordReset(user)`, which:

1. Generates a token with `EmailLinkTokenGenerator`.
2. Sends `IssuePasswordResetCommand(user.id, token)`.
3. Sends `new SendMailCommand({ ...builder.build(token), id: uuidV4Generator.generate(), to: user.email })`.
4. Catches `MailServerUnavailableError` and `MailRejectedError` and returns. Any other error propagates.

The token is issued before the mail is sent, so a mail that arrives always carries a live token.

New public methods:

- `requestPasswordReset({ clientAddress, email })` consumes `passwordResetRequestByClientAddress`, then `passwordResetRequestByEmail`. It sends `UserFindQuery({ email })`. When there is no user it returns. Otherwise it starts the reset.
- `resetPassword({ clientAddress, password, token })` consumes `passwordResetByClientAddress`, then sends `ResetPasswordCommand(token, password)`.

The inputs are two new application model interfaces, `SelfServicePasswordResetRequest` and `SelfServicePasswordReset`.

`UserManagementInputPort` does not change.

### Failures

`PasswordResetTokenInvalidError` (`src/users/application/models`, exported) is the invalid-password-reset-token failure. A short password reuses `UserInvalidError`, so a reset answers with the same failure as a sign-up with that password.

### Environment

`PIMIENTO_AUTH_PASSWORD_RESET_URL` becomes `passwordResetUrl`. `ProcessEnvironment` declares it `string | undefined`. The builder applies the page URL checks the verification URL already has, through one private `#isPageUrl`, and each variable keeps its own fixed message, which never interpolates the value:

`PIMIENTO_AUTH_PASSWORD_RESET_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials`

Both services build the auth environment, so both require the variable, although only the HTTP service sends the reset mail.

### Attempt limits

`SelfServiceAttemptAction` gains three values, and `SelfServiceAttemptService` gains their limits:

| Action | Limit | Window |
| --- | --- | --- |
| `passwordResetByClientAddress` | 30 | 1 hour |
| `passwordResetRequestByClientAddress` | 10 | 1 hour |
| `passwordResetRequestByEmail` | 3 | 1 hour |

`passwordResetRequestByEmail` joins the email actions, so its value is normalized like `passwordSignInByEmail`. The Redis counting, the keys, and the fail-closed outage stay as they are. The reset counts share nothing with the verification counts, so one inbox can receive at most three mails of each kind per hour.

### HTTP

The contract `@pimiento/backend-http` gains two component schemas, both with `additionalProperties: false`:

- `PasswordResetRequest`: `{ email }`, a string.
- `PasswordReset`: `{ password, token }`, both strings, where `token` has `pattern` `^[A-Za-z0-9_-]{43}$`.

The service gains two controllers under `src/users/adapter/http/controllers`:

- `PasswordResetRequestHttpController` at `/v1/password-reset-requests`: `POST` answers 202 after `UserSelfServiceInputPort.requestPasswordReset`.
- `PasswordResetHttpController` at `/v1/password-resets`: `POST` answers 204 after `resetPassword`.

Both take the client address the way the existing controllers do and carry `@OasResponse` for each status they can answer. `authHttpOperationPaths` gains both paths, so the request shape middleware, the method check, and CORS cover them. `ProblemHttpErrorFilter` maps `PasswordResetTokenInvalidError` to `invalid-password-reset-token` (422), and `buildProblemResponse` and the problem response objects gain the code.

## Risks / Trade-offs

- [Whoever reads the mailbox owns the account] → A reset trusts the mailbox, as every mailed link does. The 1-hour lifetime, one live token, and single use narrow the window of a leaked mail.
- [Response time reveals stored emails] → A request for a stored email sends a mail inside the request, and other requests do not, so the first is slower. Sign-up already answers `email-already-used` for a stored email, so this reveals nothing new.
- [A reset attempt costs a password hash] → The handler hashes before the store checks the token. The 30-per-hour limit per client address bounds the work one address can cause.
- [A user without a password gains one] → A provider-only user who resets now also signs in with a password. The mail proves the email, as their provider did, so this grants nothing the owner could not already do.
- [The token is in the page URL] → The frontend page must send `Referrer-Policy: no-referrer`, load no third-party script before it reads `token`, and replace the URL after reading it. A mail scanner that fetches the link only loads the page, because a reset needs the `POST` and a new password.
- [A later session is not ended] → No sessions exist yet. When they do, a reset must end every session of the user, or a squatter who signed in before the reset keeps access.

## Migration Plan

1. The Prisma migration creates `PasswordResetToken`. Existing rows are untouched.
2. Each environment sets `PIMIENTO_AUTH_PASSWORD_RESET_URL` for both services before they deploy. A missing value stops startup.
3. Rollback: deploy the previous services, then drop the `PasswordResetToken` table.

## Open Questions

- The frontend route for the reset page. This change only needs it as configuration.
- Whether sessions, when they arrive, also end on a password change made through the internal `SetUserPassword` RPC.
