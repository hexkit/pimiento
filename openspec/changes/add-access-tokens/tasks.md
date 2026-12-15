# Tasks

## 1. Domain

- [ ] 1.1 Add the `AccessTokenGrant` interface under `src/accessTokens/domain/models` of `@pimiento/backend-auth-application`, with `accessToken`, `expiresAt`, and `user` as `UserWithEmailVerification`. Add `UserWithCredentialVersion` under `src/users/domain/models`, extending `UserWithEmailVerification` with `credentialVersion`. Leave `User`, `UserWithEmailVerification`, and `UserRole` unchanged. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [ ] 1.2 Add `AccessTokenService` under `src/accessTokens/domain/services` with `expiresAtFrom` (7 days), `hashToken` (SHA-256 hex), and `isWellFormedToken` (`^[A-Za-z0-9_-]{43}$`), and no decorators. Colocate `AccessTokenService.spec.ts` with the nested `describe` structure in `docs/testing/unit-testing.md`. Cover 43 base64url characters returning true, and `''`, 42 characters, 44 characters, and 43 characters containing `=` each returning false. Cover a hash that is 64 hex characters and stable for one input, and an expiry exactly 604800000 ms after the issue time. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/domain/services/AccessTokenService.spec.ts`.

## 2. Application model

- [ ] 2.1 Add `IssueAccessTokenCommand` (`auth.accessToken.issue`), `RevokeAccessTokenCommand` (`auth.accessToken.revoke`), and `AccessTokenFindQuery` (`auth.accessToken.find`) with the fields in `design.md`, importing `reflect-metadata`. Add the `AccessTokenRecord` interface. Add `AccessTokenInvalidError`, `AccessForbiddenError`, and `AccessTokenStoreUnavailableError` (with `cause`) under `src/accessTokens/application/models`. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.
- [ ] 2.2 Add `AccessTokenPersistenceOutputPort` and `accessTokenPersistenceOutputPortIdentifier` as `Symbol.for('auth.AccessTokenPersistenceOutputPort')`. Add `AccessTokenGenerator` under `src/accessTokens/application/services`, with a spec whose `when called` path expects 43 base64url characters and two calls that differ. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/application/services/AccessTokenGenerator.spec.ts`.
- [ ] 2.3 Add `AccessTokenFixtures` with `any` and `with...` getters for tokens, hashes, expiry times, and grants, as `docs/testing/fixtures.md` describes. Verify with `pnpm --filter @pimiento/backend-auth-application run build`.

## 3. Handlers

- [ ] 3.1 Add `IssueAccessTokenCommandHandler`, `RevokeAccessTokenCommandHandler`, and `AccessTokenFindQueryHandler`. Issue hashes the token and calls `issue` with the record. Revoke calls `revoke` with the hash, and calls nothing for a malformed token. Find returns `null` without calling the port for a malformed token, and otherwise returns the port result. A port rejection propagates. Colocate a spec per handler covering those paths. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/application/handlers`.
- [ ] 3.2 Add `credentialVersion Int @default(0)` to `User` in `prisma/schema.prisma`, and a migration that adds the column as `INTEGER NOT NULL DEFAULT 0`. In `UserPersistencePrismaAdapter`:
  - Map `credentialVersion` on every user read.
  - Increment it inside the `resetPassword` transaction after the reset token is consumed.
  - Make `setPassword` one transaction that upserts the credential and increments the version.
  - Read the credential and its user inside a `RepeatableRead` transaction in `findPasswordCredentialByEmail`.

  Extend the adapter spec: each read returns the version; a successful reset and a set each send the increment in the same transaction; a reset whose token is already consumed sends no increment; and the credential read uses the `RepeatableRead` isolation level. Verify with `pnpm --filter @pimiento/backend-auth-application exec prisma validate` and `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/adapter/prisma/adapters/UserPersistencePrismaAdapter.spec.ts`.
- [ ] 3.3 Make `UserFindQuery`, `UserFindByOAuthIdentityQuery`, and `AuthenticateWithPasswordQuery` handlers return `UserWithCredentialVersion`, and update their specs and `UserFixtures`. Leave `ResetPasswordCommandHandler` and `SetUserPasswordCommandHandler` unchanged. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/application/handlers`.

## 4. Redis adapter

- [ ] 4.1 Add `AccessTokenRedisAdapter` under `src/accessTokens/adapter/redis/adapters`, injected with `authRedisClientIdentifier`. Implement the single-key commands in the `design.md` table, each wrapped in `withRedisCallTimeout`. Any error or timeout throws `AccessTokenStoreUnavailableError`. Colocate a spec that mocks the client and covers:
  - `issue` sending `SET` with the JSON record and `PXAT`.
  - `find` returning the record, `null` for a missing key, and `null` for a value that is not the record shape.
  - `revoke` sending `DEL`.
  - A rejection and a timeout on each method.

  Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/adapter/redis/adapters/AccessTokenRedisAdapter.spec.ts`.

## 5. Input ports

- [ ] 5.1 Rename `UserSelfServiceInputPort.authenticateWithPassword` and `authenticateWithOAuth` to `signInWithPassword` and `signInWithOAuth`, returning `AccessTokenGrant`. After the existing steps, generate a token, send `IssueAccessTokenCommand` with the user's `credentialVersion` and the expiry from `AccessTokenService`, and return the grant. Update the spec: a refused sign-in sends no issue command, a successful one sends one and returns the grant, and an issue rejection propagates. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/application/ports/UserSelfServiceInputPort.spec.ts`.
- [ ] 5.2 Add `AccessTokenInputPort` with `authenticate`, `authenticateAdmin`, and `signOut`, as `design.md` describes. Colocate a spec with one nested `describe` per method. For `authenticate`, cover an unknown token, a missing user, a user whose `credentialVersion` differs from the record's, and a found user with the same version. For `authenticateAdmin`, cover an admin, a member-only user, and an invalid token. For `signOut`, cover an invalid token that sends no revoke command, and a live token that sends one. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/application/ports/AccessTokenInputPort.spec.ts`.

## 6. Composition

- [ ] 6.1 Add `AccessTokenContainerModule` that binds the handlers, the input port, and the generator as singletons, and the port identifier to `AccessTokenRedisAdapter`. Colocate a spec that resolves each binding as a singleton. Export the types, messages, errors, input port, and module from `index.ts`, leaving the adapter and handlers internal. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/accessTokens/adapter/inversify/modules/AccessTokenContainerModule.spec.ts` and `pnpm --filter @pimiento/backend-auth-application run build`.
- [ ] 6.2 Confirm that `buildAuthGrpcContainer` of `@pimiento/backend-auth-grcp` needs no change: its password handlers no longer touch the token port. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run src/adapter/inversify/buildAuthGrpcContainer.spec.ts`.

## 7. HTTP contract

- [ ] 7.1 In `@pimiento/backend-http`, add the `Authentication` schema, the `authentication-required` and `forbidden` problem codes, the `bearerAuth` security scheme, and the description of tokens in `info`. Export `Authentication` from `src/index.ts`, and extend `src/index.spec.ts` to check the schema and the codes. Verify with `pnpm --filter @pimiento/backend-http run build` and `pnpm --filter @pimiento/backend-http exec vitest run src/index.spec.ts`.

## 8. HTTP service

- [ ] 8.1 Add `readBearerToken` under `src/http/adapter/http/calculations` and the `@BearerToken()` decorator. Colocate specs covering `Bearer x`, `bearer x`, `BEARER x`, no header, `Basic x`, `Bearer` with no token, and two spaces after the scheme, each returning the token or `''`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/http/adapter/http`.
- [ ] 8.2 Map `AccessTokenInvalidError` to `authentication-required` with `WWW-Authenticate: Bearer`, `AccessForbiddenError` to `forbidden`, and `AccessTokenStoreUnavailableError` to `service-unavailable` in `ProblemHttpErrorFilter`, and add both statuses to `buildProblemResponse`. Add `authenticationRequiredResponseObject` and a forbidden response object for roles. Extend the filter and response specs with each mapping and the header. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/problems`.
- [ ] 8.3 Change both sign-in handlers in `AuthenticationHttpController` to return `buildHttpAuthentication(grant)`, and add `@Delete('/current')` `signOut` answering 204. Add `@Get('/me')` to `UserHttpController`. Both new operations declare `@OasSecurity({ bearerAuth: [] })`. Colocate `buildHttpAuthentication.spec.ts` and extend both controller specs with the success path and a propagated `AccessTokenInvalidError`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/users`.
- [ ] 8.4 Replace `authHttpOperationPaths` with `httpOperations` (`method`, `path` as a Hono path pattern, `body`). In `buildHttpHonoApp`, register the client address middleware for every operation, the body middleware only for body operations, `queryStringMiddleware` for the others, CORS per path with its methods and `Authorization, Content-Type`, and `Allow` from the path's methods. Extend `buildHttpHonoApp.spec.ts` with: a `GET /v1/users/me` query string refused before the controller; `DELETE /v1/authentications/current` with `Content-Type: text/plain` reaching the controller; the preflight for `/v1/authentications/current` naming `DELETE`; `POST /v1/authentications/current` answering 405 with `Allow: DELETE`; and `GET /v1/users/me` with `Pimiento-Client-Address` and a wrong secret answering 400. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/http/adapter/hono`.
- [ ] 8.5 Load `AccessTokenContainerModule` in `buildHttpContainer`, and extend its spec to resolve `AccessTokenInputPort`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/adapter/inversify/buildHttpContainer.spec.ts`. Then start the auth cache with `pnpm --filter @pimiento/backend-tools run start:dev`, and run the HTTP service with `pnpm --filter @pimiento/backend-http-service run start`. Sign in a verified user with `curl`. Confirm that `GET /v1/users/me` with the token answers 200, `DELETE /v1/authentications/current` answers 204, and the same `GET` then answers 401 with `WWW-Authenticate: Bearer`.

## 9. Storefront

- [ ] 9.1 Add `readHttpApiResult`, `getFromHttpApi`, and `deleteFromHttpApi` under `src/http/api`, and move `postToHttpApi` onto `readHttpApiResult`. Add `buildHttpApiBearerHeaders` under `src/http/server`, importing `server-only`. Colocate specs for each status family and an unreachable API. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/http`.
- [ ] 9.2 Change `Session` to `{ accessToken, expiresAt, user }`. Make `createSession` expire the key with `PXAT` at `expiresAt` and the cookie at the same time, make `findSession` return `undefined` for a value without `accessToken`, and remove `SESSION_LIFETIME_SECONDS`. Update `SessionFixtures` and the specs. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/sessions`.
- [ ] 9.3 Store the authentication in `signIn`. Make `signOut` call `DELETE /v1/authentications/current`, deleting the session and cookie on 204 or `authentication-required`, and keeping both on any other failure. Add `getCurrentUser()` under `src/users/server`, and render the account page from it, redirecting to `/login` on `authentication-required`. Extend the action, server, and page specs with each path. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/users 'src/app/(shop)/account'`.

## 10. Documentation

- [ ] 10.1 Update `docs/architecture/backend/http.md` with an authentication section, `docs/architecture/frontend/sessions.md` with the token in the session and without the two open issues, and the `AGENTS.md` HTTP paragraph. Verify by reading each changed section against `design.md`.

## 11. Checks

- [ ] 11.1 From the repository root, run `pnpm run lint`, `pnpm run test:uncommitted`, and `pnpm run unused --no-config-hints`. Turbo runs `build` before lint and tests, which regenerates the contract types and typechecks.
