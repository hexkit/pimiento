# Design

## Context

See `proposal.md` for why. The requirements are `specs/access-token/spec.md` and `specs/user-http-api/spec.md`.

`add-auth-user` listed "a session, a refresh token, or any token this application issues" as a non-goal, and `user-http-api` says sign-in "SHALL NOT issue a session, a cookie, or a token". The storefront fills the gap with its own Redis session, which holds a copy of the user. That works for one account page. It gives the HTTP service no way to know who calls an operation, which the store change needs.

The auth application already keeps shared state in its Redis (`AuthRedisContainerModule`, `withRedisCallTimeout`, the nonce and attempt adapters), and fails closed when Redis is down. Access tokens follow the same pattern. `EmailLinkTokenService` is the model for a random token whose hash is the only thing stored.

The `user-http-api` delta here modifies requirements that `add-password-reset` and `forward-storefront-client-address` added or changed (`Operations`, `Forwarded client address`). Both are archived, so the delta applies to the current spec.

## Goals / Non-Goals

**Goals:**

- Sign-in issues an opaque access token. The HTTP service authenticates a request from `Authorization: Bearer`.
- The auth application decides who the caller is and whether that caller is an admin. The HTTP service never handles a role.
- Sign-out revokes one token. A password change ends every token of the user in the same database write, without depending on Redis.
- Token state lives in Redis and fails closed.
- The storefront uses the token, so its account page shows the stored user and sign-out ends the token.

**Non-Goals:**

- Refresh tokens, sliding expiry, or a "remember me" lifetime.
- Signed tokens (JWT) or a token other services check without the auth application.
- A cookie issued by the HTTP API.
- Listing or revoking a user's tokens through an API, or revoking tokens when roles change. No operation changes roles today.
- Authenticating gRPC calls. gRPC stays behind the trust boundary in `docs/architecture/backend/grpc.md`.

## Decisions

### An opaque token in Redis, not a JWT

A JWT can be checked without a store, but it cannot be revoked before it expires. Sign-out and a password reset would leave it valid, and the token would carry the roles it was issued with. Revoking it needs a deny list in Redis, which brings back the store the JWT was meant to avoid, plus signing keys to rotate. An opaque token costs one Redis read per authenticated request. The HTTP service already depends on that Redis for attempts and nonces, and the token rules need it to fail closed anyway.

The token is 32 bytes from `randomBytes`, base64url encoded (43 characters), like the email link tokens. The store keeps its SHA-256 hex digest, so a Redis dump holds no usable token. A token has 256 bits of entropy, so checking one counts no attempt.

The lifetime is a fixed 7 days. That matches the storefront session, so both expire together. Nothing extends a token: a sliding expiry would need a write on every request. A refresh token is not needed while the token can be revoked.

### The token travels in the body and the `Authorization` header

Sign-in returns the token in the JSON body, and callers send it back as `Authorization: Bearer <token>`. A cookie set by the API would need CSRF protection, `SameSite` rules across the storefront and API origins, and `Access-Control-Allow-Credentials`, which the cross-origin rule forbids. The storefront calls the API from its server and keeps the token in its own session, so no browser script sees it.

### Domain

`src/accessTokens/domain/models/AccessTokenGrant.ts`:

```ts
export interface AccessTokenGrant {
  accessToken: string;
  expiresAt: Date;
  user: UserWithEmailVerification;
}
```

`src/accessTokens/domain/services/AccessTokenService.ts`, with no decorators:

```ts
const TOKEN_PATTERN: RegExp = /^[A-Za-z0-9_-]{43}$/;
const ACCESS_TOKEN_LIFETIME_MS: number = 604_800_000;

export class AccessTokenService {
  public expiresAtFrom(issuedAt: Date): Date {
    return new Date(issuedAt.getTime() + ACCESS_TOKEN_LIFETIME_MS);
  }

  public hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  public isWellFormedToken(token: string): boolean {
    return TOKEN_PATTERN.test(token);
  }
}
```

`src/users/domain/models/UserWithCredentialVersion.ts`:

```ts
export interface UserWithCredentialVersion extends UserWithEmailVerification {
  credentialVersion: number;
}
```

`User`, `UserWithEmailVerification`, and `UserRole` do not change.

### Application messages

Decorate only the classes the buses route. Import `reflect-metadata` from each module.

| Class | Identifier | Carries | Returns |
| --- | --- | --- | --- |
| `IssueAccessTokenCommand` | `auth.accessToken.issue` | `userId`, `credentialVersion`, `token`, `expiresAt` | — |
| `RevokeAccessTokenCommand` | `auth.accessToken.revoke` | `token` | — |
| `AccessTokenFindQuery` | `auth.accessToken.find` | `token` | `AccessTokenRecord \| null` |

`AccessTokenRecord` is an application interface, `{ credentialVersion, userId }`. It is what the store keeps for a token.

Handlers use `SyncTransportDeclaration` for commands and implement `CqrsQueryHandler` for the query. Each constructs `AccessTokenService` and injects `AccessTokenPersistenceOutputPort`:

- `IssueAccessTokenCommandHandler` hashes the token and calls `issue(tokenHash, { credentialVersion, userId }, expiresAt)`.
- `RevokeAccessTokenCommandHandler` calls `revoke(tokenHash)`. A malformed token calls nothing.
- `AccessTokenFindQueryHandler` returns `null` for a malformed token without calling the port, and otherwise returns `find(tokenHash)`.

Errors under `src/accessTokens/application/models`, all exported:

- `AccessTokenInvalidError`: the invalid-access-token failure.
- `AccessForbiddenError`: the forbidden failure.
- `AccessTokenStoreUnavailableError`: the token-store-unavailable failure, with the Redis error as `cause`.

`AccessTokenGenerator` (`src/accessTokens/application/services`) returns `randomBytes(32).toString('base64url')`. It is a separate class from `EmailLinkTokenGenerator`, so each token keeps a name that says what it is for.

### The persistence port and its Redis adapter

```ts
export interface AccessTokenPersistenceOutputPort {
  find(tokenHash: string): Promise<AccessTokenRecord | null>;
  issue(
    tokenHash: string,
    record: AccessTokenRecord,
    expiresAt: Date,
  ): Promise<void>;
  revoke(tokenHash: string): Promise<void>;
}
```

The identifier is `Symbol.for('auth.AccessTokenPersistenceOutputPort')`. `AccessTokenRedisAdapter` (`src/accessTokens/adapter/redis/adapters`) injects `authRedisClientIdentifier`. Each call goes through `withRedisCallTimeout`, and any error or timeout throws `AccessTokenStoreUnavailableError`. There is no fallback.

| Method | Redis |
| --- | --- |
| `issue` | `SET auth:access-token:<hash> {"credentialVersion":<n>,"userId":"<id>"} PXAT <expiresAt>` |
| `find` | `GET auth:access-token:<hash>`. A missing key, or a value that is not that JSON shape, is `null` |
| `revoke` | `DEL auth:access-token:<hash>` |

Each method is one Redis command on one key, so there is nothing to keep atomic across keys and no per-user index. Redis expiry removes expired tokens. A token that a password change made stale stays in Redis until it expires, and `authenticate` refuses it.

### Sign-in issues a token

`UserSelfServiceInputPort.authenticateWithPassword` and `authenticateWithOAuth` become `signInWithPassword` and `signInWithOAuth`, and return `AccessTokenGrant`. Each runs the same attempt, nonce, command, and query steps as before, then calls `#issueAccessToken(user)` with the `UserWithCredentialVersion` that step returned:

1. `issuedAt = new Date()`, `expiresAt = accessTokenService.expiresAtFrom(issuedAt)`, `token = accessTokenGenerator.generate()`.
2. Send `IssueAccessTokenCommand(user.id, user.credentialVersion, token, expiresAt)`.
3. Return `{ accessToken: token, expiresAt, user }`.

For a password sign-in, the version comes from the same read that loaded the password hash (see the credential version section below). So the token records the version under which the password was proved. For an ID token sign-in, it comes from the read after the identity check. The proof does not involve the password, so the version current at that read is the right one.

A refused sign-in throws before step 1, so it issues nothing. A token store failure in step 2 comes after the attempt was counted and, for an ID token, after the nonce was used and a first sign-in linked the identity. Those steps stay: undoing them would need a second write to stores that may be failing too. The caller starts a new sign-in, which for an ID token means a new authorization request. The HTTP controllers are the only callers of the old names, so the rename has no other effect. The storefront calls the HTTP API.

### A separate input port authenticates tokens

`AccessTokenInputPort` (`src/accessTokens/application/ports`) injects the command bus and the query bus:

- `authenticate(accessToken)` sends `AccessTokenFindQuery`. On `null` it throws `AccessTokenInvalidError`. Otherwise it sends `UserFindQuery({ id: record.userId })`. It throws `AccessTokenInvalidError` when the user is gone or the user's `credentialVersion` differs from the record's, and otherwise returns the user.
- `authenticateAdmin(accessToken)` calls `authenticate` and throws `AccessForbiddenError` unless the user's roles include `UserRole.admin`.
- `signOut(accessToken)` calls `authenticate`, then sends `RevokeAccessTokenCommand`.

Keeping the role check here means the HTTP service never imports `UserRole`, and its existing lint rule stays as it is. A future role check is another method on this port, such as an `authenticateMember`, not a role argument from the HTTP service. The first operation that calls `authenticateAdmin` arrives with `add-store`.

### A credential version ends tokens with the password change

Each `User` row has `credentialVersion Int @default(0)`. A database trigger increments it in the same transaction as every write that stores or removes a password. Each token records the version it was issued with, and `authenticate` refuses a token whose version is not current. So the password write itself ends every earlier token, and nothing about it touches Redis.

Revoking through Redis instead would need the password write and the revocation, two stores, to be ordered. Revoking first lets a reset that then loses its race end tokens issued after the winning reset. Revoking after leaves tokens alive when Redis fails in between. Either way, a sign-in that checked the old password just before the write can still issue a token afterwards. The version closes all three gaps with one database column.

- The migration creates `increment_credential_version()` and an `AFTER INSERT OR DELETE OR UPDATE OF "passwordHash"` row trigger on `PasswordCredential`. It runs `UPDATE "User" SET "credentialVersion" = "credentialVersion" + 1 WHERE "id"` is the row's `userId`. The trigger runs inside the statement that writes the credential, so the `resetPassword` transaction and the `setPassword` upsert increment the version with no adapter change.
- The increment lives in the database, not in the adapter, so it does not depend on which code wrote the password. During a rollback, the previous HTTP service and the previous `auth-grcp` still store passwords through their own adapters. With an adapter increment, a password changed then would leave the version alone, and a token issued before the rollback would authenticate again once this change is redeployed. The trigger keeps the version in step with every password write, whatever the deploy.
- A reset whose token was already consumed returns `false` before it writes the credential, so it fires no trigger and ends no token.
- `findPasswordCredentialByEmail` reads the credential and its user, version included, inside `$transaction(..., { isolationLevel: 'RepeatableRead' })`. That makes both reads one snapshot, so the version always belongs to the hash that was verified. Reading the hash and then the version outside a snapshot could pair an old hash with a new version and let an old password mint a valid token.
- Every user read the application exposes (`UserFindQuery`, `UserFindByOAuthIdentityQuery`, `AuthenticateWithPasswordQuery`) returns `UserWithCredentialVersion`. Callers that expect `UserWithEmailVerification` keep working, and `buildHttpUser` and the gRPC mapping copy only the fields they name, so the version never leaves the process.
- The OpenID takeover of an unverified account removes a password, so the trigger increments the version. An unverified user holds no tokens, so this ends nothing.

`ResetPasswordCommandHandler`, `SetUserPasswordCommandHandler`, and the password writes in `UserPersistencePrismaAdapter` do not change: the trigger does the increment. Neither needs the token port, so `@pimiento/backend-auth-grcp` does not load `AccessTokenContainerModule`.

The migration adds `credentialVersion INTEGER NOT NULL DEFAULT 0` to `User`, then the function and the trigger, in raw SQL in the Prisma migration. Prisma does not model triggers, so `prisma migrate dev` leaves them alone. Existing users start at 0, and no tokens exist yet.

### Composition

`AccessTokenContainerModule` binds the three handlers, `AccessTokenInputPort`, and `AccessTokenGenerator` with `.toSelf().inSingletonScope()`, and binds `accessTokenPersistenceOutputPortIdentifier` to `AccessTokenRedisAdapter` in singleton scope. `AccessTokenService` is not bound.

Only the HTTP service loads `AccessTokenContainerModule`. `UserSelfServiceContainerModule` relies on `AccessTokenGenerator` from it.

`index.ts` adds `AccessTokenGrant`, `UserWithCredentialVersion`, the three messages, the three errors, `AccessTokenInputPort`, and `AccessTokenContainerModule`. The Redis adapter and the handlers stay internal.

### HTTP contract

`@pimiento/backend-http` `openapi/v1/openapi.json`:

- `Authentication`: `accessToken` (string, `pattern` `^[A-Za-z0-9_-]{43}$`), `expiresAt` (string, `format` `date-time`), and `user` (`$ref` `User`), all required, `additionalProperties: false`.
- `Problem.code` gains `authentication-required` and `forbidden`.
- `components.securitySchemes.bearerAuth`: `type: http`, `scheme: bearer`.
- `info.description` describes sign-in tokens and bearer authentication.
- Export the `Authentication` type from `src/index.ts`.

### HTTP service

- `AuthenticationHttpController`: both sign-ins call `signInWith*` and return `buildHttpAuthentication(grant)`, which maps `expiresAt` with `toISOString()` and the user with `buildHttpUser`. New `@Delete('/current')` `signOut`, `@StatusCode(204)`, calls `accessTokenInputPort.signOut(token)`.
- `UserHttpController`: new `@Get('/me')` `findCurrentUser` calls `accessTokenInputPort.authenticate(token)` and returns `buildHttpUser`.
- Both new operations declare `@OasSecurity({ bearerAuth: [] })` plus the 401, 503, and 500 response objects. `authenticationRequiredResponseObject` is new in `problemResponseObjects`.
- `@BearerToken()` (`src/http/adapter/http/decorators`) is a custom parameter decorator over `readBearerToken(authorization)`. The calculation returns the text after a case-insensitive `Bearer` and one space, or `''` when the header is missing or uses another scheme. `AccessTokenInputPort` refuses `''` as malformed, so the controller has no separate branch for a missing header.
- `user-http-api` said that any failure outside the user mapping is `internal-error`. The delta narrows that fallback to failures no HTTP API requirement maps, so the access codes here and the store codes in `add-store` are not 500s.
- `ProblemHttpErrorFilter` maps `AccessTokenInvalidError` to `authentication-required` with `WWW-Authenticate: Bearer`, special-cased like `TooManyAttemptsError`'s `Retry-After`, `AccessForbiddenError` to `forbidden`, and `AccessTokenStoreUnavailableError` to `service-unavailable`. `buildProblemResponse` gains the two statuses.
- `authHttpOperationPaths` becomes `httpOperations`, a list of `{ method, path, body }` whose paths are Hono path patterns, so a later feature can add `/v1/stores/:storeId`. `buildHttpHonoApp` registers the client address middleware for every operation, so a forwarded address without an accepted secret is refused the same way everywhere, whether or not the operation counts attempts. It registers the body limit and `requestShapeMiddleware` only for operations with `body: true`. Operations without a body get `queryStringMiddleware`, which refuses any query string with `invalid-request`. CORS registers per path, grouping that path's methods, with `allowHeaders: ['Authorization', 'Content-Type']`. `notFound` matches the request path against the patterns and answers 405 with `Allow` set to that path's methods.
- `buildHttpContainer` loads `AccessTokenContainerModule`.

The body is not read for an operation without one, so `DELETE` with an arbitrary `Content-Type` passes. A schema check on path or query parameters is not needed: these two operations have none.

### Storefront

- `Session` becomes `{ accessToken, expiresAt, user }`. `createSession` sets the Redis key with `PXAT` at `expiresAt`, and the cookie `Expires` at the same time, so the session never outlives its token. `SESSION_LIFETIME_SECONDS` goes away.
- `findSession` treats a stored value without `accessToken` as no session, so sessions written before this change sign the shopper out once, instead of breaking the account page.
- `signIn` stores the authentication the API returns.
- `signOut` calls `DELETE /v1/authentications/current` with the session token. On 204 or `authentication-required` it deletes the session and the cookie. On `service-unavailable` or an unreachable API it keeps both and returns `service-unavailable`, the same fail-closed answer a Redis outage gives today.
- `getCurrentUser()` (`src/users/server`) reads the session and calls `GET /v1/users/me`. The account page renders that user. On `authentication-required` it deletes the session and redirects to `/login`. On any other failure it throws, and the existing error boundary asks the shopper to retry.
- `src/http/api` gains `getFromHttpApi` and `deleteFromHttpApi`, sharing the response handling of `postToHttpApi` through `readHttpApiResult`. `buildHttpApiBearerHeaders(accessToken)` lives in `src/http/server`, because only the server holds the token.

### Documentation

- `docs/architecture/backend/http.md`: an authentication section that covers bearer tokens, the 401 and 403 codes, role checks in the auth application, and the preflight headers.
- `docs/architecture/frontend/sessions.md`: the session holds the access token. Remove both open issues: a reset now ends sessions, and the account page reads the current user.
- `AGENTS.md`: the HTTP service authenticates callers with access tokens from the auth application.

## Risks / Trade-offs

- [One Redis read and one database read per authenticated request] → Both stores already serve every sign-in. The user read is what makes role changes and removed users apply at once. Caching the user would bring back the stale copy.
- [The storefront session value holds a live token] → The session key is hashed, but the value is not. Anyone who reads the storefront Redis can act as a signed-in shopper for up to 7 days. Keep that Redis private, as today. Encrypting the value is a follow-up.
- [Shoppers sign in again every 7 days] → This is accepted until a refresh flow exists.
- [Stale tokens stay in Redis until they expire] → A password change makes them unusable without deleting them. Each is one small key with a 7-day expiry.
- [The version increment is not visible in the Prisma schema or covered by unit tests] → The migration holds it, and `design.md` and the schema comment on `credentialVersion` name the trigger. Unit tests mock Prisma, as they do for the unique indexes.
- [A repeatable-read transaction on every password sign-in] → It wraps two reads and no write, so it cannot fail with a serialization error. It costs one round trip for `BEGIN` and `COMMIT`.
- [Breaking change to the sign-in response] → The storefront and the HTTP service deploy together. Old sessions sign the shopper out once.

## Migration Plan

One auth database migration adds `credentialVersion` to `User` and the trigger that increments it. Run it before deploying the services that read it. From then on every password write increments the version, whichever service version made it. The Redis keys start empty.

Deploy the auth gRPC service, the HTTP service, and the storefront together. Sign-in's response shape changes, and an older storefront would store a session with no user. After deploy, sessions without a token count as signed out.

Rollback is redeploying the previous auth gRPC service, HTTP service, and storefront, and leaving the migration in place. Older code ignores the column, and the trigger keeps incrementing it on every password write the older code makes. So when this change is redeployed, a token issued before the rollback authenticates only if its user's password has not changed since. Reverting the migration would drop the trigger and lose that guarantee, so a rollback does not revert it. Sessions written by the new storefront hold `user`, so the old storefront still renders them.

A sign-out during a rollback does not end the token. The previous storefront deletes only its own session, and the previous HTTP service has no sign-out operation, so the token stays in Redis. When this change is redeployed, a token that was signed out during the rollback authenticates again. It stops at the earlier of two events: its expiry, at most 7 days after it was issued, or its user's next password change. The storefront session that held the token is gone, so only a caller that kept its own copy can use it. That window is accepted. To close it, delete every `auth:access-token:*` key (`SCAN` with `MATCH`, then `UNLINK`) before redeploying. That ends every token, so every shopper signs in again.
