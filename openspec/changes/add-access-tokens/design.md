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
- Sign-out revokes one token. A password change revokes every token of the user.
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

`User`, `UserWithEmailVerification`, and `UserRole` do not change.

### Application messages

Decorate only the classes the buses route. Import `reflect-metadata` from each module.

| Class | Identifier | Carries | Returns |
| --- | --- | --- | --- |
| `IssueAccessTokenCommand` | `auth.accessToken.issue` | `userId`, `token`, `expiresAt` | — |
| `RevokeAccessTokenCommand` | `auth.accessToken.revoke` | `token` | — |
| `AccessTokenUserIdFindQuery` | `auth.accessToken.findUserId` | `token` | `string \| null` |

Handlers use `SyncTransportDeclaration` for commands and implement `CqrsQueryHandler` for the query. Each constructs `AccessTokenService` and injects `AccessTokenPersistenceOutputPort`:

- `IssueAccessTokenCommandHandler` hashes the token and calls `issue(tokenHash, userId, expiresAt)`.
- `RevokeAccessTokenCommandHandler` calls `revoke(tokenHash)`. A malformed token calls nothing.
- `AccessTokenUserIdFindQueryHandler` returns `null` for a malformed token without calling the port, and otherwise returns `findUserId(tokenHash)`.

Errors under `src/accessTokens/application/models`, all exported:

- `AccessTokenInvalidError`: the invalid-access-token failure.
- `AccessForbiddenError`: the forbidden failure.
- `AccessTokenStoreUnavailableError`: the token-store-unavailable failure, with the Redis error as `cause`.

`AccessTokenGenerator` (`src/accessTokens/application/services`) returns `randomBytes(32).toString('base64url')`. It is a separate class from `EmailLinkTokenGenerator`, so each token keeps a name that says what it is for.

### The persistence port and its Redis adapter

```ts
export interface AccessTokenPersistenceOutputPort {
  findUserId(tokenHash: string): Promise<string | null>;
  issue(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  revoke(tokenHash: string): Promise<void>;
  revokeAllOfUser(userId: string): Promise<void>;
}
```

The identifier is `Symbol.for('auth.AccessTokenPersistenceOutputPort')`. `AccessTokenRedisAdapter` (`src/accessTokens/adapter/redis/adapters`) injects `authRedisClientIdentifier`. Each call goes through `withRedisCallTimeout`, and any error or timeout throws `AccessTokenStoreUnavailableError`. There is no fallback.

| Method | Redis |
| --- | --- |
| `issue` | `MULTI`: `SET auth:access-token:<hash> <userId> PXAT <expiresAt>`, `SADD auth:user-access-tokens:<userId> <hash>`, `PEXPIREAT auth:user-access-tokens:<userId> <expiresAt>`, `EXEC` |
| `findUserId` | `GET auth:access-token:<hash>`, `null` when missing |
| `revoke` | `GET` the user id. If there is one, `MULTI`: `DEL` the token key, `SREM` the hash from the user set, `EXEC` |
| `revokeAllOfUser` | one `EVAL` that deletes `auth:access-token:<hash>` for each member of `auth:user-access-tokens:<userId>`, then deletes the set |

Every token has the same lifetime, so the newest token expires last, and `PEXPIREAT` on each issue keeps the user set alive exactly as long as its newest token. Redis expiry removes expired tokens. A set member whose token has expired is harmless: `revokeAllOfUser` deletes a key that is already gone.

`revokeAllOfUser` runs as one script, so a sign-in that lands during a password reset either is in the set the script reads or runs after it. Reading the set and deleting in a later `MULTI` would let that token survive. The script builds token keys from set members, so it needs a single Redis node, which is what the auth cache is. A cluster would need hash tags on both keys. `revoke` can race with `revokeAllOfUser` only in ways that delete more, never less.

### Sign-in issues a token

`UserSelfServiceInputPort.authenticateWithPassword` and `authenticateWithOAuth` become `signInWithPassword` and `signInWithOAuth`, and return `AccessTokenGrant`. Each runs the same attempt, nonce, command, and query steps as before, then calls `#issueAccessToken(user)`:

1. `issuedAt = new Date()`, `expiresAt = accessTokenService.expiresAtFrom(issuedAt)`, `token = accessTokenGenerator.generate()`.
2. Send `IssueAccessTokenCommand(user.id, token, expiresAt)`.
3. Return `{ accessToken: token, expiresAt, user }`.

A refused sign-in throws before step 1, so it issues nothing. A token store failure in step 2 comes after the attempt was counted and, for an ID token, after the nonce was used and a first sign-in linked the identity. Those steps stay: undoing them would need a second write to stores that may be failing too. The caller starts a new sign-in, which for an ID token means a new authorization request. The HTTP controllers are the only callers of the old names, so the rename has no other effect. The storefront calls the HTTP API.

### A separate input port authenticates tokens

`AccessTokenInputPort` (`src/accessTokens/application/ports`) injects the command bus and the query bus:

- `authenticate(accessToken)` sends `AccessTokenUserIdFindQuery`. On `null` it throws `AccessTokenInvalidError`. Otherwise it sends `UserFindQuery({ id })` and returns that user, or throws `AccessTokenInvalidError` when the user is gone.
- `authenticateAdmin(accessToken)` calls `authenticate` and throws `AccessForbiddenError` unless the user's roles include `UserRole.admin`.
- `signOut(accessToken)` calls `authenticate`, then sends `RevokeAccessTokenCommand`.

Keeping the role check here means the HTTP service never imports `UserRole`, and its existing lint rule stays as it is. A future role check is another method on this port, such as an `authenticateMember`, not a role argument from the HTTP service. The first operation that calls `authenticateAdmin` arrives with `add-store`.

### A password change revokes first

Revoking after the password changed would leave tokens alive when Redis fails between the two steps, so both handlers revoke first. Both inject `AccessTokenPersistenceOutputPort` next to the user persistence port. Handlers call ports and send nothing on a bus, so this stays within the rules.

`ResetPasswordCommandHandler`:

1. Check the reset token shape and the new password, as today.
2. Call the new `UserPersistenceOutputPort.findUserIdByPasswordResetToken(tokenHash, now)`. The Prisma adapter reads `passwordResetToken` by `tokenHash` and returns its `userId` when `expiresAt > now`, otherwise `null`. On `null`, throw `PasswordResetTokenInvalidError`.
3. `revokeAllOfUser(userId)`. On failure, `AccessTokenStoreUnavailableError` propagates and the reset token is not consumed.
4. Hash the password and call `resetPassword` as today. A reset that loses a race for the same token still returns `false` and throws `PasswordResetTokenInvalidError`, after revoking tokens that the winning reset revokes anyway.

`SetUserPasswordCommandHandler` calls `revokeAllOfUser(command.userId)` after the id and password checks and before `setPassword`.

### Composition

`AccessTokenContainerModule` binds the three handlers, `AccessTokenInputPort`, and `AccessTokenGenerator` with `.toSelf().inSingletonScope()`, and binds `accessTokenPersistenceOutputPortIdentifier` to `AccessTokenRedisAdapter` in singleton scope. `AccessTokenService` is not bound.

`UserContainerModule`'s password handlers now need the access token port. So every container that loads `UserContainerModule` also loads `AccessTokenContainerModule`: the HTTP service and `@pimiento/backend-auth-grcp`. `UserSelfServiceContainerModule` relies on `AccessTokenGenerator` from the same module.

`index.ts` adds `AccessTokenGrant`, the three messages, the three errors, `AccessTokenInputPort`, and `AccessTokenContainerModule`. The Redis adapter and the handlers stay internal.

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
- [The revoke-all script needs a single Redis node] → The auth cache is one node. Moving to a cluster means hash-tagging both keys by user id.
- [A sign-in can slip between revoking and the password write] → A sign-in with the old password that finishes after the revoke script and before the new password is stored keeps its token. The window is one database write. That token expires within 7 days, and the next password change revokes it.
- [Breaking change to the sign-in response] → The storefront and the HTTP service deploy together. Old sessions sign the shopper out once.

## Migration Plan

No database migration. The Redis keys start empty.

Deploy the auth gRPC service, the HTTP service, and the storefront together. Sign-in's response shape changes, and an older storefront would store a session with no user. After deploy, sessions without a token count as signed out.

Rollback is redeploying the previous HTTP service and storefront. Tokens left in Redis expire within 7 days. Sessions written by the new storefront hold `user`, so the old storefront still renders them.
