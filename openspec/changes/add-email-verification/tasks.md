# Tasks

## 1. Email address library

- [x] 1.1 Add `packages/backend/libraries/email-address` as `@pimiento/backend-email-address`, copying `package.json` scripts, `tsconfig.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.lintstagedrc.json`, `.gitignore`, and `.npmignore` from `@pimiento/backend-common`. Verify with `pnpm install` and `pnpm --filter @pimiento/backend-email-address run build`.
- [x] 1.2 Move `isValidAddress`, `isCarriableAddress`, and `asciiDomainOf`, their constants, and their private helpers from the mail `MailService` into `EmailAddressService` under `src/addresses/domain/services`, and move their spec tables with them. Export the class from `src/index.ts`. Verify with `pnpm --filter @pimiento/backend-email-address exec vitest run`, which runs the moved cases unchanged.
- [x] 1.3 Make `@pimiento/backend-mail-application` depend on the library. `SendMailCommandHandler`, `EnvironmentFromProcessEnvironmentBuilder`, and `MailTransportNodemailerAdapter` use `EmailAddressService` for the address checks and `MailService` for the rest. Verify with `pnpm --filter @pimiento/backend-mail-application exec vitest run`, which passes with no change to any expected value.

## 2. Persistence

- [x] 2.1 Add `emailVerified` and the `EmailVerificationToken` model to `prisma/schema.prisma` as `design.md` shows, and add a migration under `prisma/migrations`. The migration adds the column with default false, sets it to true for users with an `OAuthIdentity` row and no `PasswordCredential` row, and creates the table. Verify with `pnpm --filter @pimiento/backend-auth-application run db:migrate` against the dev database, then `psql` showing the column and the table.
- [x] 2.2 Update `UserPersistencePrismaAdapter`:
  - every find returns `emailVerified`;
  - `createWithOAuthIdentity` stores true;
  - add `replaceEmailVerificationToken`, mapping `P2003` to `UserNotFoundError`;
  - add `verifyEmail` as the transaction in `design.md`;
  - add `takeOverWithOAuthIdentity` as the transaction in `design.md`, sharing the identity link step with `linkOAuthIdentity`.

  Cover each find, both creates, an upsert that replaces a token, the missing user, `verifyEmail` with a live, an expired, an unknown, and a concurrently deleted token, and `takeOverWithOAuthIdentity` with a new identity, an identity already linked to the user, an already verified user, an identity linked to another user, and another identity at the issuer in `UserPersistencePrismaAdapter.spec.ts`. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/adapter/prisma`.

## 3. Domain

- [x] 3.1 Add `UserWithEmailVerification` under `src/users/domain/models` and switch every persistence find, query handler result, `PasswordCredential.user`, and input port result to it. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [x] 3.2 Add `EmailVerificationService` with `isWellFormedToken`, `hashToken`, and `expiresAtFrom`. Its spec covers 43 characters, 42 and 44 characters, `+` and `=`, a known SHA-256 vector, and an issue time across a daylight saving change. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/domain/services/EmailVerificationService.spec.ts`.
- [x] 3.3 Change `UserService.isValidEmail` to the stored email rule in `design.md`, using `EmailAddressService`. Add `@pimiento/backend-email-address` to auth's `dependencies`. The spec covers every scenario of the `Email` requirement. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/domain/services/UserService.spec.ts`.
- [x] 3.4 Add the three attempt actions and their limits to `SelfServiceAttemptAction` and `SelfServiceAttemptService`. Normalize `emailVerificationRequestByEmail` like `passwordSignInByEmail`. Verify with the `SelfServiceAttemptService` spec, extended with a row per new action.

## 4. Environment

- [x] 4.1 Add `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL` to `ProcessEnvironment` as `string | undefined` and `emailVerificationUrl` to `Environment`. Add the builder check and the fixed message from `design.md`, and add the variable to auth's `.env.example` as `http://localhost:5173/verify-email`. The spec covers https with a path, local http, missing, unparsable, remote http, a query, a fragment, and credentials, and checks that no message contains the value. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/env`.

## 5. Application model

- [x] 5.1 Add `IssueEmailVerificationCommand`, `VerifyEmailCommand`, `EmailNotVerifiedError`, `EmailVerificationTokenInvalidError`, `EmailAlreadyVerifiedError`, `EmailVerificationMailContent`, `SelfServiceEmailVerification`, and `SelfServiceEmailVerificationRequest` under `src/users/application/models`. Add fixtures for the tokens and the requests to `UserFixtures`. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [x] 5.2 Add `replaceEmailVerificationToken`, `takeOverWithOAuthIdentity`, and `verifyEmail` to `UserPersistenceOutputPort`. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [x] 5.3 Add `EmailVerificationTokenGenerator` under `src/users/application/services`, with a spec that checks the length, the alphabet, and that two tokens differ. Verify with its spec.
- [x] 5.4 Add `EmailVerificationMailBuilder` under `src/users/application/builders`. The spec covers the subject, the link in both bodies, a page URL with a path, the 24-hour notice, and HTML escaping of a page URL path that contains `&`. Verify with its spec.

## 6. Handlers

- [x] 6.1 Add `IssueEmailVerificationCommandHandler`. The spec covers a missing user, a verified user, and an unverified user, checking the hash and an expiry of 24 hours after a frozen clock. Verify with its spec.
- [x] 6.2 Add `VerifyEmailCommandHandler`. The spec covers a malformed token, which never calls the port, a port that returns false, and a port that returns true. Verify with its spec.
- [x] 6.3 Make `AuthenticateWithPasswordQueryHandler` throw `EmailNotVerifiedError` after a match for an unverified user. Add that case, and a wrong password for an unverified user, to its spec. Verify with its spec.
- [x] 6.4 Make `AuthenticateWithOAuthCommandHandler` take over an unverified user whose stored email the ID token proves, linked or found by email, and throw `EmailNotVerifiedError` for any other linked unverified user. Accept a concurrent link only to a verified user. Its spec covers both takeovers, a linked unverified user with an unverified, another, or no claim email, a takeover that loses to a concurrent verification, a takeover conflict re-read as a verified and as an unverified user, and an unverified user with another subject at the issuer. Verify with its spec.
- [x] 6.5 Make `CreateUserWithPasswordCommandHandler` and `CreateUserWithOAuthIdentityCommandHandler` pass the new rule through the persistence call. Verify that their existing specs pass with `emailVerified` in each expected value.

## 7. Input ports

- [x] 7.1 Add `#startEmailVerification` and the new methods to `UserSelfServiceInputPort`, and start the verification in `signUpWithPassword`. The spec covers:
  - the command order of each method;
  - a sign-up whose mail fails as unavailable and as rejected, which still returns the user;
  - a sign-up whose mail fails as invalid, which propagates;
  - a request for no user, a verified user, an unverified user, and a concurrently verified user;
  - each attempt refusal, which sends nothing after it.

  Verify with its spec.
- [x] 7.2 Add `#startEmailVerification` and `verifyEmail` to `UserManagementInputPort`, and start the verification in `createWithPassword`. Cover them like 7.1. Add `@pimiento/backend-mail-application` to auth's `dependencies`. Verify with its spec.

## 8. Composition

- [x] 8.1 Bind both new handlers, `EmailVerificationTokenGenerator`, and `EmailVerificationMailBuilder` in `UserContainerModule`. Its spec checks each binding, and a sync bus path where `VerifyEmailCommand` reaches the persistence stub. Verify with its spec.
- [x] 8.2 Export the new commands, errors, input models, and `UserWithEmailVerification` from `src/index.ts`. Verify with `pnpm --filter @pimiento/backend-auth-application run build` and `pnpm run unused --no-config-hints`.

## 9. gRPC

- [x] 9.1 Add `VerifyEmail` and `email_verified` to `proto/auth/user/v1/user.proto` in `@pimiento/backend-auth-user-grpc`. Verify with `pnpm --filter @pimiento/backend-auth-user-grpc run build`.
- [x] 9.2 Add `verifyEmail` to `UserGrpcService`, and map `emailVerified` onto every returned user. Cover both in its spec. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run`.
- [x] 9.3 Load the mail modules in `buildAuthGrpcContainer`, read the mail environment in `startAuthGrpcServer`, and add the four variables to its process environment list, `turbo.json`, and `.env.example`. The container spec sends one `SendMailCommand` to a stubbed transporter. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run`.

## 10. HTTP

- [x] 10.1 Add `EmailVerification`, `EmailVerificationRequest`, and `User.emailVerified` to `openapi/v1/openapi.json` in `@pimiento/backend-http`. Verify with `pnpm --filter @pimiento/backend-http run build` and its `index.spec.ts` extended to the new schemas.
- [x] 10.2 Add `EmailVerificationHttpController` and `EmailVerificationRequestHttpController`, and add their paths to `authHttpOperationPaths`. The specs cover 204 and 202, the input port call with the client address, and that the 202 body is empty. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/users`.
- [x] 10.3 Map the two new errors in `ProblemHttpErrorFilter`, add the 403 status and both codes to `buildProblemResponse` and the problem response objects, and add `emailVerified` to `buildHttpUser`. Verify with the specs of those modules.
- [x] 10.4 Load the mail modules in `buildHttpContainer`, read the mail environment in `startHttpServer`, and add the four variables to its process environment list, `turbo.json`, and `.env.example`. The container spec sends one `SendMailCommand` to a stubbed transporter. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run`.
- [x] 10.5 Extend `buildHttpApp.spec.ts` with the new operations:
  - request shape: a 42-character token, a token in the query string, and an extra field;
  - `GET /v1/email-verifications` answering 405;
  - a preflight for each new path.

  Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/server`.

## 11. Manual check

- [x] 11.1 Start the dev tools and the HTTP service with `PIMIENTO_AUTH_EMAIL_VERIFICATION_URL=http://localhost:5173/verify-email`. Then:
  - sign up with `POST /v1/users/password` and read the mail with `curl -s http://127.0.0.1:1080/api/email`;
  - check that password sign-in answers 403 `email-not-verified`;
  - post the token from the link to `POST /v1/email-verifications`, then check that sign-in answers 200 and that the same token answers 422;
  - request a new mail for a verified, an unknown, and an unverified email, and check that only the unverified one produces a mail and that the earlier link stops working.

  Repeat the sign-up with the mail server stopped, and check that it answers 201.

## 12. Checks

- [x] 12.1 From the repository root run `pnpm run unused --no-config-hints`, `pnpm run lint`, and `pnpm run test:uncommitted`. Verify that all three pass and that `pnpm exec openspec validate add-email-verification --strict` reports the change valid.
