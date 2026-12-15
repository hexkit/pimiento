# Tasks

## 1. Shared mailed token rule

- [x] 1.1 Rename `EmailVerificationService` to `EmailLinkTokenService`, rename `expiresAtFrom` to `verificationExpiresAtFrom`, and add `passwordResetExpiresAtFrom` (1 hour). Rename `EmailVerificationTokenGenerator` to `EmailLinkTokenGenerator`. Update every caller, spec, and binding. The service spec keeps its existing rows and adds a 1-hour expiry, including an issue time across a daylight saving change. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users`.
- [x] 1.2 Move the HTML escaping of `EmailVerificationMailBuilder` to `escapeHtml` under `src/users/application/calculations`, with a spec for each escaped character and a string with none. Rename `EmailVerificationMailContent` to `AccountMailContent`. Verify that the `EmailVerificationMailBuilder` spec passes unchanged apart from the type name.

## 2. Persistence

- [x] 2.1 Add the `PasswordResetToken` model and the `User.passwordResetToken` relation to `prisma/schema.prisma` as `design.md` shows, and add a migration under `prisma/migrations` that creates the table. Verify with `pnpm --filter @pimiento/backend-auth-application run db:migrate` against the dev database, then `psql` showing the table.
- [x] 2.2 Add `replacePasswordResetToken` and `resetPassword` to `UserPersistenceOutputPort` and `UserPersistencePrismaAdapter`, as `design.md` describes. `UserPersistencePrismaAdapter.spec.ts` covers:
  - an upsert that replaces a reset token, and a missing user mapped from `P2003`;
  - `resetPassword` with a live, an expired, an unknown, and a concurrently deleted token;
  - for a live token, the password upsert, the verified flag, and the verification token delete.

  Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/adapter/prisma`.

## 3. Domain and environment

- [x] 3.1 Add `passwordResetByClientAddress`, `passwordResetRequestByClientAddress`, and `passwordResetRequestByEmail` to `SelfServiceAttemptAction`, add their limits to `SelfServiceAttemptService`, and add `passwordResetRequestByEmail` to its email actions. Extend its spec with a row per new action, including the normalized email. Verify with that spec.
- [x] 3.2 Add `PIMIENTO_AUTH_PASSWORD_RESET_URL` to `ProcessEnvironment` and `passwordResetUrl` to `Environment`. Share the page URL checks through `#isPageUrl`, add the fixed message from `design.md`, and add the variable to auth's `.env.example` as `http://localhost:5173/reset-password`. The spec covers https with a path, local http, missing, unparsable, remote http, a query, a fragment, and credentials, and checks that no message contains the value. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/env`.

## 4. Application model

- [x] 4.1 Add `IssuePasswordResetCommand`, `ResetPasswordCommand`, `PasswordResetTokenInvalidError`, `SelfServicePasswordResetRequest`, and `SelfServicePasswordReset` under `src/users/application/models`. Add fixtures for the reset token and both inputs to `UserFixtures`. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [x] 4.2 Add `PasswordResetMailBuilder` under `src/users/application/builders`. The spec covers the subject, the link in both bodies, a page URL with a path, the 1-hour notice, the unchanged-password notice, and HTML escaping of a page URL path that contains `&`. Verify with its spec.

## 5. Handlers

- [x] 5.1 Add `IssuePasswordResetCommandHandler`. The spec covers a malformed id, which never calls the port, a port that rejects with `UserNotFoundError`, and a stored user, checking the hash and an expiry of 1 hour after a frozen clock. Verify with its spec.
- [x] 5.2 Add `ResetPasswordCommandHandler`. The spec covers:
  - a malformed token, which never hashes or calls the port;
  - a password of 7 code points, which never hashes or calls the port;
  - a password that needs NFKC normalization, hashed in normalized form;
  - a port that returns false, and a port that returns true.

  Verify with its spec.

## 6. Input port

- [x] 6.1 Add `#startPasswordReset`, `requestPasswordReset`, and `resetPassword` to `UserSelfServiceInputPort`. The spec covers:
  - the command and query order of each method;
  - a request for no user, a verified user, an unverified user, and a user without a password;
  - a request whose mail fails as unavailable and as rejected, which still resolves;
  - a request whose mail fails as invalid, which propagates;
  - each attempt refusal, which sends nothing after it.

  Verify with its spec.

## 7. Composition

- [x] 7.1 Bind both new handlers and `PasswordResetMailBuilder` in `UserContainerModule`. Its spec checks each binding, and a sync bus path where `ResetPasswordCommand` reaches the persistence stub. Verify with its spec.
- [x] 7.2 Export the new commands, the error, and the input models from `src/index.ts`. Verify with `pnpm --filter @pimiento/backend-auth-application run build` and `pnpm run unused --no-config-hints`.

## 8. Services

- [x] 8.1 Add `PIMIENTO_AUTH_PASSWORD_RESET_URL` to the process environment list, `turbo.json`, and `.env.example` of `@pimiento/backend-auth-grcp`. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run`.
- [x] 8.2 Add `PasswordResetRequest` and `PasswordReset` to `openapi/v1/openapi.json` in `@pimiento/backend-http`. Verify with `pnpm --filter @pimiento/backend-http run build` and its `index.spec.ts` extended to the new schemas.
- [x] 8.3 Add `PasswordResetRequestHttpController` and `PasswordResetHttpController`, and add their paths to `authHttpOperationPaths`. The specs cover 202 and 204, the input port call with the client address, and that both bodies are empty. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/users`.
- [x] 8.4 Map `PasswordResetTokenInvalidError` in `ProblemHttpErrorFilter`, and add `invalid-password-reset-token` to `buildProblemResponse` and the problem response objects. Add the variable to the HTTP service's process environment list, `turbo.json`, and `.env.example`. Verify with the specs of those modules.
- [x] 8.5 Extend `buildHttpApp.spec.ts` with the new operations:
  - request shape: a 42-character token, a token in the query string, a missing password, and an extra field;
  - `GET /v1/password-resets` answering 405;
  - a preflight for each new path.

  Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/server`.

## 9. Manual check

- [x] 9.1 Start the dev tools and the HTTP service with `PIMIENTO_AUTH_PASSWORD_RESET_URL=http://localhost:5173/reset-password`. Then:
  - sign up with `POST /v1/users/password` as `jsmith@example.com` with password `squatter-pass`, and check that sign-in answers 403 `email-not-verified`;
  - request a reset with `POST /v1/password-reset-requests` and read the mail with `curl -s http://127.0.0.1:1080/api/email`;
  - post the token from the link with a password of 7 code points, and check that it answers 422 `invalid-user`;
  - post it again with `owner-pass`, and check that it answers 204;
  - check that sign-in with `owner-pass` answers 200, that sign-in with `squatter-pass` answers 401, and that the same token answers 422 `invalid-password-reset-token`;
  - request a reset for an unknown email and check that it answers 202 and produces no mail.

  Repeat the request with the mail server stopped, and check that it answers 202.

## 10. Checks

- [x] 10.1 From the repository root run `pnpm run unused --no-config-hints`, `pnpm run lint`, and `pnpm run test:uncommitted`. Verify that all three pass and that `pnpm exec openspec validate add-password-reset --strict` reports the change valid.
