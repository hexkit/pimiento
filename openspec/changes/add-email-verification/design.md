# Design

## Context

`@pimiento/backend-auth-application` creates users with a password or an ID token, and signs them in. Two driving services use it: the internal gRPC service `@pimiento/backend-auth-grcp` through `UserManagementInputPort`, and the public HTTP service `@pimiento/backend-http-service` through `UserSelfServiceInputPort`. The HTTP service runs the auth application in its own process. It does not call the gRPC service, and this change keeps it that way.

`@pimiento/backend-mail-application` delivers one mail per `SendMailCommand`. It has no input port, so another application sends that command from its own input port, as `docs/architecture/cqrs.md` describes under calling another application. The mail delivery change left one question open: where the email address rule lives once auth adopts it. This change answers it.

Nothing records today whether a user's email is verified. An ID token sign-up already requires `email_verified` true, so a user created that way has a proven email. A password user has not.

## Goals / Non-Goals

**Goals:**

- Record on every user whether its email is verified.
- Send a verification link whenever a user is created with a password, by either input port.
- Verify an email from a token, once, within 24 hours.
- Let an anonymous caller ask for a new link without learning anything about the account.
- Refuse sign-in to an unverified user, unless a provider proves the stored email, which takes the account over.
- Store only emails that mail delivery accepts.

**Non-Goals:**

- The frontend page. The link points to a configured URL, and the page reads `token` and calls `POST /v1/email-verifications`.
- Sessions. Verifying does not sign the user in.
- Changing an email, resetting a password, or removing unverified accounts.
- An outbox or retries for the mail. A failed mail leaves the user unverified, and the user requests another.
- Localized mail content. The mail is English.
- A gRPC RPC to request a new mail. The HTTP operation serves every user, admins included.

## Decisions

### Verification state is a new user type

The openspec config and `AGENTS.md` keep existing domain models unchanged and add new interfaces instead. `User` stays as it is. A new domain interface carries the flag:

```ts
export interface UserWithEmailVerification extends User {
  emailVerified: boolean;
}
```

Every persistence find, every query handler result, and both input ports return `UserWithEmailVerification` where they return `User` today. `PasswordCredential` is an application model, so its `user` field changes type in place. The package exports the new interface next to `User`.

### The address rule moves to a shared library

Auth must store only emails mail delivery accepts, so both need one rule. Auth could not import it from the mail package: `MailService` is internal, and a package exports only domain types, commands, queries, and container modules. A query on the mail bus would not help either, because the rule runs inside the auth create handler, and a handler never sends on a bus.

The rule moves to a new library, `@pimiento/backend-email-address` at `packages/backend/libraries/email-address`, scaffolded from `@pimiento/backend-common`. It exports `EmailAddressService` with the three address methods `MailService` has today, moved unchanged with their spec cases:

- `isValidAddress(address)`: the RFC 5321 and RFC 6531 mailbox rule.
- `isCarriableAddress(address)`: no `<` or `>`, and no domain that `domainToASCII` reads as an IPv4 address other than the domain itself, such as `123`.
- `asciiDomainOf(address)`: the domain in ASCII form, built one label at a time.

It has no decorator and no dependency. `MailService` keeps the id, subject, sender name, and body checks. The mail handler, the mail env builder, and the nodemailer adapter construct `EmailAddressService` where they construct `MailService` today. Mail's observable behavior does not change.

### Stored email rule

`UserService.normalizeEmail` still trims and lowercases. `UserService.isValidEmail(email)` becomes `isValidAddress(email) && isCarriableAddress(email)`, plus a domain that does not start with `[` and contains a dot. The domain is the text after the last `@`, which a valid address guarantees is the domain. The dot rule keeps the existing refusal of `jsmith@example`, and the `[` rule refuses address literals, which no sign-up needs.

Lowercasing a local part changes the mailbox in theory. It is kept, because email uniqueness and every find depend on it. Stored users are not checked again.

### Tokens

`EmailVerificationTokenGenerator` (`src/users/application/services`, next to `UuidV4Generator`) returns `randomBytes(32).toString('base64url')`: 43 characters, 256 bits.

`EmailVerificationService` (`src/users/domain/services`) holds the pure rules:

- `isWellFormedToken(token)`: `/^[A-Za-z0-9_-]{43}$/`.
- `hashToken(token)`: the SHA-256 of the token as 64 hex characters, from `node:crypto`.
- `expiresAtFrom(issuedAt)`: `issuedAt` plus 24 hours.

The token has 256 bits of entropy, so a fast hash is enough. A slow hash only matters for secrets a person chose. The database holds the hash, so a leaked table verifies nothing.

### Persistence

```prisma
model User {
  id                     String                  @id @db.Uuid
  email                  String                  @unique @db.VarChar(254)
  emailVerified          Boolean                 @default(false)
  roles                  UserRole[]
  passwordCredential     PasswordCredential?
  oauthIdentities        OAuthIdentity[]
  emailVerificationToken EmailVerificationToken?
  created_at             DateTime                @default(now())
  updated_at             DateTime                @updatedAt
}

model EmailVerificationToken {
  userId    String   @id @db.Uuid
  tokenHash String   @unique @db.Char(64)
  expiresAt DateTime @db.Timestamptz(3)
  user      User     @relation(fields: [userId], references: [id])
}
```

The token row's key is the user id, so a user has one token at most and issuing a new one replaces the old one.

`UserPersistenceOutputPort` changes:

- `createWithPassword` stores `emailVerified` false, through the column default.
- `createWithOAuthIdentity` stores `emailVerified` true.
- Every find returns `emailVerified`.
- New `replaceEmailVerificationToken(userId, tokenHash, expiresAt): Promise<void>` upserts the token row. A missing user throws `UserNotFoundError`, from the foreign key error `P2003`.
- New `takeOverWithOAuthIdentity(userId, identity): Promise<boolean>`, described under the sign-in section.
- New `verifyEmail(tokenHash, now): Promise<boolean>` runs one transaction. It reads the row by `tokenHash`. When there is none, or `expiresAt` is not after `now`, it returns false. Otherwise it deletes by `tokenHash` with `deleteMany`. A count of 0 means a concurrent call won, so it returns false. Then it sets the user's `emailVerified` to true and returns true. Under read committed, the second of two concurrent deletes waits for the first and then deletes nothing, so one token verifies once.

### Commands and handlers

Both commands use `SyncTransportDeclaration`, like every command in the package.

`IssueEmailVerificationCommand` (`auth.user.issueEmailVerification`) carries `userId` and `token`. Its handler:

1. Finds the user by id. A malformed id or a missing user throws `UserNotFoundError`, and a malformed id is never read.
2. Throws `EmailAlreadyVerifiedError` when `emailVerified` is true.
3. Calls `replaceEmailVerificationToken(userId, hashToken(token), expiresAtFrom(new Date()))`.

`VerifyEmailCommand` (`auth.user.verifyEmail`) carries `token`. Its handler throws `EmailVerificationTokenInvalidError` when the token is not well formed, or when `verifyEmail(hashToken(token), new Date())` returns false.

The input port generates the token and passes it in the command, as it generates user ids today. The input port needs the raw token for the mail, and the handler never returns it.

### Sign-in refuses an unverified user

- `AuthenticateWithPasswordQueryHandler` throws `EmailNotVerifiedError` after the password matches, when `credential.user.emailVerified` is false. A wrong password still throws `AuthenticationFailedError` first, so the new failure tells nothing to a caller without the password.
- `AuthenticateWithOAuthCommandHandler` takes over an unverified user when the ID token proves its stored email: the `email_verified` claim is boolean true and the `email` claim, under the email rule, equals the stored email. That holds for a user the identity is already linked to and for a user found by email. Any other linked unverified user is an `EmailNotVerifiedError`. A user found by email with another subject at the token issuer is still an `AuthenticationFailedError`, and nothing changes.
- The takeover is one call, `takeOverWithOAuthIdentity(userId, identity): Promise<boolean>`. In one transaction it sets `emailVerified` with `updateMany` where the user is still unverified, deletes the password credential and the verification token, and links the identity, or keeps it when it is already linked to that user. A count of 0 means a concurrent verification won, so it returns false, and the handler links the identity to the now verified user as usual. An identity linked to another user is `OAuthIdentityAlreadyUsedError`, and the transaction rolls back.
- After a link or takeover fails on a uniqueness conflict, the handler re-reads the identity and accepts it only when it is linked to a verified user. A race can never sign in an unverified account.

This closes an account pre-hijack. The attacker registers the victim's email with a password. Without the takeover, the victim's provider sign-in fails and their sign-up answers `email-already-used`, so the victim's only way in is to verify the attacker's account by mail, after which the attacker's password still works. With it, the victim's provider sign-in proves the email and the attacker's password is gone. The cost is that a real owner who signed up with a password and never verified also loses that password when they sign in with a provider.

### The verification mail

`EmailVerificationMailBuilder` (`src/users/application/builders`) implements `Builder<EmailVerificationMailContent, [string]>` from `@pimiento/backend-patterns`. It injects `EnvironmentService` and returns `{ html, subject, text }` for a token:

- The link is `new URL(emailVerificationUrl)` with `searchParams.set('token', token)`.
- The subject is `Verify your email address`.
- The text body says to open the link to verify the address, that the link expires in 24 hours, and to ignore the mail if the reader did not sign up.
- The HTML body says the same with the link in an `<a href>`. Every interpolated value is HTML-escaped.

`EmailVerificationMailContent` is an application model interface.

### Input ports

Both ports gain a private `#startEmailVerification(user)`. Each port repeats it, as they already repeat the OpenID sign-in steps instead of sharing a base class. It:

1. Generates a token.
2. Sends `IssueEmailVerificationCommand(user.id, token)`.
3. Sends `new SendMailCommand({ ...builder.build(token), id: uuidV4Generator.generate(), to: user.email })`, imported from `@pimiento/backend-mail-application`.
4. Catches `MailServerUnavailableError` and `MailRejectedError` and returns. Any other error propagates, including `MailInvalidError`, which the stored email rule makes a defect.

The token is issued before the mail is sent, so a mail that arrives always carries a live token.

`UserSelfServiceInputPort`:

- `signUpWithPassword` finds the created user, starts the verification, and returns the user.
- New `verifyEmail({ clientAddress, token })` consumes `emailVerificationByClientAddress`, then sends `VerifyEmailCommand(token)`.
- New `requestEmailVerification({ clientAddress, email })` consumes `emailVerificationRequestByClientAddress`, then `emailVerificationRequestByEmail`. It then sends `UserFindQuery({ email })`. When there is no user, or the email is verified, it returns. Otherwise it starts the verification. An `EmailAlreadyVerifiedError` from a concurrent verification also returns.

The inputs are two new application model interfaces, `SelfServiceEmailVerification` and `SelfServiceEmailVerificationRequest`.

`UserManagementInputPort`:

- `createWithPassword` finds the created user, starts the verification, and returns the user.
- New `verifyEmail(token)` sends `VerifyEmailCommand(token)`.

The auth package lists `@pimiento/backend-mail-application` in `dependencies`. The mail package never depends on auth.

### Failures

New error classes under `src/users/application/models`, all exported:

- `EmailNotVerifiedError` is the email-not-verified failure.
- `EmailVerificationTokenInvalidError` is the invalid-verification-token failure.
- `EmailAlreadyVerifiedError` is thrown by the issue handler and caught by the input ports. No driving service sees it.

### Environment

`PIMIENTO_AUTH_EMAIL_VERIFICATION_URL` becomes `emailVerificationUrl`. `ProcessEnvironment` declares it `string | undefined`, because a service copies only the variables that are set. The builder refuses a missing value and any URL that fails these checks:

- `URL.canParse` is true.
- The protocol is `https:`, or it is `http:` and the hostname is `localhost` or `127.0.0.1`.
- `search`, `hash`, `username`, and `password` are empty.

The message is fixed text and never interpolates the value: `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials`.

### Attempt limits

`SelfServiceAttemptAction` gains three values, and `SelfServiceAttemptService` gains their limits:

| Action | Limit | Window |
| --- | --- | --- |
| `emailVerificationByClientAddress` | 30 | 1 hour |
| `emailVerificationRequestByClientAddress` | 10 | 1 hour |
| `emailVerificationRequestByEmail` | 3 | 1 hour |

`emailVerificationRequestByEmail` normalizes its value the way `passwordSignInByEmail` does. The service keeps both in one set of email actions instead of comparing to one action. The Redis counting, the keys, and the fail-closed outage stay as they are.

### gRPC

`proto/auth/user/v1/user.proto` gains these:

```proto
rpc VerifyEmail(VerifyEmailRequest) returns (VerifyEmailResponse);

message VerifyEmailRequest {
  string token = 1;
}

message VerifyEmailResponse {}
```

`User` gains `bool email_verified = 6;`. `UserGrpcService` adds `verifyEmail`, which calls `UserManagementInputPort.verifyEmail`, and maps `emailVerified` onto every user it returns. Application errors propagate as they do today.

### HTTP

The contract `@pimiento/backend-http` gains two component schemas, both with `additionalProperties: false`:

- `EmailVerification`: `{ token }`, where `token` has `pattern` `^[A-Za-z0-9_-]{43}$`.
- `EmailVerificationRequest`: `{ email }`, a string.

`User` also gains a required boolean `emailVerified`.

The service gains two controllers under `src/users/adapter/http/controllers`, each on its own path as the existing controllers are:

- `EmailVerificationHttpController` at `/v1/email-verifications`: `POST` answers 204 after `UserSelfServiceInputPort.verifyEmail`.
- `EmailVerificationRequestHttpController` at `/v1/email-verification-requests`: `POST` answers 202 after `requestEmailVerification`.

Both take the client address the way the existing controllers do and carry `@OasResponse` for each status they can answer. Both sign-in operations of `AuthenticationHttpController` also document the 403 response.

`authHttpOperationPaths` gains both paths, so the request shape middleware, the method check, and CORS cover them. `ProblemHttpErrorFilter` maps `EmailNotVerifiedError` to `email-not-verified` (403) and `EmailVerificationTokenInvalidError` to `invalid-verification-token` (422). `buildProblemResponse` and the problem response objects gain the 403 status and both codes. `buildHttpUser` adds `emailVerified`.

### Services load the mail application

Both services follow the rule in `docs/architecture/cqrs.md`.

- `buildAuthGrpcContainer` and `buildHttpContainer` load the mail `EnvContainerModule`, `MailSmtpContainerModule`, and `MailContainerModule`. They import the mail env exports under aliases, for example `EnvContainerModule as MailEnvContainerModule` and `EnvironmentService as MailEnvironmentService`, because auth exports the same names.
- Their `PROCESS_ENVIRONMENT_NAMES`, their `turbo.json` `start` and `start:dev` environment, and their `.env.example` gain `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL` and the three `PIMIENTO_MAIL_*` variables.
- `startAuthGrpcServer` and `startHttpServer` call the mail `EnvironmentService.get()` next to auth's, so a bad mail variable stops startup.
- Each container spec sends one `SendMailCommand` through the real command bus to a stubbed transporter, which proves the mail handler is bound.

## Risks / Trade-offs

- [Unverified accounts block a password-only owner] → Someone who registers another person's email with a password holds that email. An owner with a provider takes the account over by signing in. An owner without one gets `email-already-used` on sign-up, and verifying by mail leaves the squatter's password working. A password reset, or replacing unverified accounts on sign-up, is a later change, listed below.
- [A failed mail is silent] → The input port swallows the unavailable and rejected mail failures so the sign-up stands. Nothing records them, because the application has no logger. The user sees no mail and requests another.
- [Response time reveals unverified accounts] → A request for an unverified email sends a mail inside the request, and other requests do not, so the first is slower. Sign-up already reveals whether an email is stored, so this leaks less than the API already does.
- [Existing password users are locked out] → The migration leaves every user with a password unverified, a linked provider identity or not, and sign-in now refuses them until they request a mail or sign in with a provider that proves the email. The provider sign-in removes their password. There is no frontend yet, so few such users exist.
- [The token is in the page URL] → The frontend page must send `Referrer-Policy: no-referrer`, load no third-party script before it reads `token`, and replace the URL after reading it. A mail scanner that fetches the link only loads the page, because verifying needs the `POST`.
- [The steps are not one transaction] → Creating the user, issuing the token, and sending the mail are separate calls. A failure after the create leaves an unverified user with no mail, or with no token, and a request for a new mail recovers both.

## Migration Plan

1. The Prisma migration adds `User.emailVerified` as `BOOLEAN NOT NULL DEFAULT false`, sets it to true for every user with an `OAuthIdentity` row and no `PasswordCredential` row, and creates `EmailVerificationToken`. A user with both may have had the identity linked after a password sign-up, by an internal caller that never compares emails or by the link-by-email sign-in that did not check who set the password, so the stored email stays unproven.
2. Each environment sets `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL` and the three `PIMIENTO_MAIL_*` variables for both services before they deploy. A missing value stops startup.
3. Rollback: deploy the previous services, then drop the `EmailVerificationToken` table and the `emailVerified` column.

## Open Questions

- How an owner without a provider recovers an email a squatter registered: a password reset, or replacing an unverified account on password sign-up.
- The frontend route for the verification page. This change only needs it as configuration.
