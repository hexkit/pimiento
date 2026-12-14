# Design

## Context

See `proposal.md` for why. The requirements are `specs/user/spec.md`.

`@pimiento/backend-fulfillment-application` is the reference for layout, CQRS, ports, Prisma, and tests. `@pimiento/backend-fulfillment-grcp` is the reference for a driving service. `@pimiento/backend-price-application` is the reference for mapping Prisma unique violations. The protobuf contract is a separate package, as `docs/architecture/grpc.md` describes for service zones and currencies: `@pimiento/backend-fulfillment-service-zone-grpc` and `@pimiento/backend-price-currency-grpc`. `pnpm-workspace.yaml` already includes `packages/backend/apps/*/*` and `packages/backend/services/*`.

Application code injects `commandBusIdentifier` and `queryBusIdentifier` from `@pimiento/backend-common`. It does not declare a bus identifier of its own. The driving service binds one `CqrsProvider` onto those identifiers.

There is no user model in the repo today. The `User` and `UserRole` names in `docs/testing/fixtures.md` are a fixture example (`commoner`, `lord`). This change does not use that example.

The auth gRPC service is internal. It runs every RPC it receives. The trust boundary in `docs/architecture/grpc.md` and the checks listed in `proposal.md` put authentication and authorization of the end user on the calling process.

The HTTP service is public. It is a second driving adapter of the same application, not a gRPC client. It is the process that performs the trust-boundary checks for anonymous sign-up and sign-in. The repo has no HTTP service yet. `@inversifyjs/http-core` and `@inversifyjs/http-hono` are the HTTP counterparts of the `@inversifyjs/grpc-core` and `@inversifyjs/grpc-js` packages the gRPC services use.

## Goals / Non-Goals

**Goals:**

- Put the user feature in a new `@pimiento/backend-auth-application`, split into domain, application, and adapter.
- Dispatch creates, set-password, link, and OpenID authenticate on the in-process command bus with `SyncTransportDeclaration`. Dispatch password authenticate and find on the query bus.
- Keep email, password normalization and length, roles, issuer shape, and the two provider-document URLs in domain services. Handlers enforce them.
- Store the password only as a scrypt hash of its NFKC form.
- Validate an ID token in an adapter behind a port. Find the provider through OpenID Connect Discovery, fall back to RFC 8414, and keep provider documents and signing keys in Redis.
- Fail startup on a malformed issuer configuration.
- Expose the use cases through a gRPC driving service that calls the input port.
- Expose anonymous sign-up and sign-in through a public HTTP driving service that calls a self-service input port.
- Make admin creation unreachable from the HTTP service: by request shape, by input port signature, by container bindings, and by lint.
- Check the ID token nonce and limit attempts for the HTTP service in the application, behind output ports, so the rules are handlers and not middleware.

**Non-Goals:**

- Authenticating or authorizing the gRPC caller. The caller owns that.
- Limiting gRPC sign-in attempts. The gRPC caller owns that. The HTTP service limits its own.
- A session, a refresh token, or any token this application issues. Without one, the HTTP service offers no operation that needs an authenticated end user.
- Find, set-password, and link over HTTP.
- Creating an admin, or changing any role, over HTTP.
- The authorization-code redirect and the code-for-token exchange. The client submits the ID token.
- Checking `nonce` on gRPC. The gRPC caller that performed the redirect owns that check.
- A nonce the server issues. The client generates it, as OpenID Connect Core section 3.1.2.1 describes, and the server makes it single use.
- TLS in the HTTP service. A proxy in front of it terminates TLS.
- A provider that does not issue an ID token.
- Provider display names, provider CRUD, and a stored provider row.
- Password reset, a change of email, a change of roles, and deletion of a user.
- An auth Postgres service under `packages/backend/tools`.
- Caching a failed provider read.
- A second transport, or one transaction around a write and the read that follows it.

## Decisions

### A new application package owns the user

Create `packages/backend/apps/auth/application` as `@pimiento/backend-auth-application`. Users live in `src/users`. Putting them in the fulfillment application would mix accounts into fulfillment.

Scaffold the package from the fulfillment application:

- `package.json` uses the same CQRS, Inversify, and Prisma dependency set, plus `jose` for ID token verification and `redis` for the provider cache. Peer dependencies stay `inversify` and `@inversifyjs/config`. Description is the auth application. Repository directory is `packages/backend/apps/auth/application`. Scripts match the fulfillment application, `db:migrate` (`prisma migrate deploy`) included, so the root `db:migrate` migrates the auth database.
- Copy `tsconfig.json`, `turbo.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore`.
- `src/generated/**` stays gitignored and ignored by lint and format. `build` runs `prisma generate` and then `tsc`.
- Local imports use a `.js` extension.
- `AuthPrismaContainerModule` follows `FulfillmentPrismaContainerModule`. The connection string comes from `EnvironmentService.get().databaseUrl`.
- `prisma.config.ts` follows the fulfillment one: it reads `PIMIENTO_AUTH_DATABASE_URL`, an optional `PIMIENTO_AUTH_SHADOW_DATABASE_URL`, and points schema and migrations at `prisma/`.

`.env.example`:

```dotenv
PIMIENTO_AUTH_DATABASE_URL=postgresql://pimiento:pimiento@localhost:5432/pimiento_auth
PIMIENTO_AUTH_GRPC_HOST=127.0.0.1
PIMIENTO_AUTH_GRPC_PORT=50053
PIMIENTO_AUTH_OAUTH_ISSUERS=
PIMIENTO_AUTH_REDIS_URL=redis://localhost:6379
```

Fulfillment uses port `50051` and price uses `50052`. The host is `127.0.0.1`, not the `0.0.0.0` the other services use, because the auth service runs every RPC for anyone who reaches it: a developer machine should not offer it to the local network. A deployment sets the private interface it listens on. The example configures no issuer, so a fresh checkout starts and password sign-in works. A developer adds `https://accounts.google.com|<their client id>` to try a provider.

### The environment fails fast on bad issuers

`Environment` is `{ databaseUrl, grpcHost, grpcPort, oauthIssuers, redisUrl }`. `oauthIssuers` is `readonly OAuthIssuerConfiguration[]`, and `OAuthIssuerConfiguration` is `{ clientId, issuer }`, an interface under `src/env/application/models`. `ProcessEnvironment` carries the five variables. `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, and `EnvContainerModule` follow the fulfillment env feature.

`PIMIENTO_AUTH_OAUTH_ISSUERS` is a comma-separated list. Each entry is `issuer|clientId`. The builder:

1. Splits on `,`, trims each entry, and drops an empty entry, so a trailing comma is harmless.
2. Splits each remaining entry on the first `|` and trims both sides. An entry without `|`, or with an empty client id, is invalid.
3. Keeps the issuer string as submitted. An issuer that fails `OAuthIssuerService.isValidIssuer` is invalid.
4. Compares issuers code point by code point. An issuer equal to an earlier entry's issuer is invalid.

An invalid entry throws `EnvironmentInvalidError` (under `src/env/application/models`) whose message names `PIMIENTO_AUTH_OAUTH_ISSUERS`, the 1-based entry position, and the reason. The builder does not drop it. `startAuthGrpcServer` reads `EnvironmentService.get()` before it binds the port, as the fulfillment and price servers do, so the service exits without listening. An empty variable builds an empty list.

Dropping a bad entry would leave a provider silently unusable until someone notices failed sign-ins. Failing at startup surfaces the mistake at deploy time.

### The domain is interfaces plus pure checks

No existing domain model changes. `created_at` and `updated_at` stay on the Prisma user row.

```ts
export enum UserRole {
  admin = 'admin',
  member = 'member',
}

export interface OAuthIdentity {
  id: string;
  issuer: string;
  subject: string;
}

export interface User {
  email: string;
  id: string;
  oauthIdentities: readonly OAuthIdentity[];
  passwordSet: boolean;
  roles: readonly UserRole[];
}
```

`UserRole` is this closed set because the spec names `admin` and `member`. A stored role catalog would be a second concept. The password hash is not a field of `User`.

`UserService` and `OAuthIssuerService` live under `src/users/domain/services`. They have no Inversify, Prisma, or CQRS decorators.

`UserService`:

- `normalizeEmail` trims and lowercases.
- `isValidEmail` is true when the normalized value matches `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`, contains no U+0000, and has 1 through 254 code points (`[...value].length`). PostgreSQL text cannot store U+0000, so the check rejects it as an invalid user instead of letting the insert fail.
- `normalizePassword` returns `password.normalize('NFKC')`. It does not trim.
- `isValidPassword` is true when the normalized password is well formed and has 8 through 128 code points. It counts code points, not UTF-16 code units, so `'😀'.repeat(100)` is 100.
- `isWellFormedPassword` is false when the password has an unpaired UTF-16 surrogate. Hashing encodes the password as UTF-8, which turns each unpaired surrogate into U+FFFD, so two different passwords would share a hash. Password sign-in fails such a password before any read.
- `isValidId` is true for a canonical UUID.
- `isValidRoles` is true when the list is non-empty, every entry is `UserRole.admin` or `UserRole.member`, and no entry repeats. A hole in a sparse list is an invalid entry. Order is kept. The create commands copy the role list, so a later change by the caller cannot reach the handler.

NFKC follows NIST SP 800-63B. Without it, the same password typed on two keyboards can produce different bytes and fail to match. No user exists yet, so no stored hash needs rehashing.

`OAuthIssuerService`:

- `isValidIssuer` is true when the value is an `https` URL with a host and with an empty username, password, query, and fragment.
- `openIdConfigurationUrl` removes one trailing slash from the issuer and appends `/.well-known/openid-configuration`, per OpenID Connect Discovery section 4. `https://accounts.google.com` becomes `https://accounts.google.com/.well-known/openid-configuration`. `https://example.com/issuer1/` becomes `https://example.com/issuer1/.well-known/openid-configuration`.
- `authorizationServerMetadataUrl` inserts `/.well-known/oauth-authorization-server` between the host and the path, after removing one trailing slash from the path, per RFC 8414 section 3.1. `https://accounts.google.com` becomes `https://accounts.google.com/.well-known/oauth-authorization-server`. `https://example.com/issuer1/` becomes `https://example.com/.well-known/oauth-authorization-server/issuer1`.
- `isValidSubject` is true for 1 through 255 characters whose code points are all in `0x01` through `0x7F`. U+0000 is excluded because PostgreSQL text cannot store it.

Handlers construct these services and call them. A failed check throws and does not call the persistence port. Checking only in the input port would let a command sent on the bus skip the rule.

### Commands carry the secret the handler checks

Decorate only the classes the buses route. Import `reflect-metadata` from each command and query module.

| Class | Identifier | Carries |
| --- | --- | --- |
| `CreateUserWithPasswordCommand` | `auth.user.createWithPassword` | `id`, `email`, `password`, `roles` |
| `CreateUserWithOAuthIdentityCommand` | `auth.user.createWithOAuthIdentity` | `id`, `identityId`, `idToken`, `roles` |
| `SetUserPasswordCommand` | `auth.user.setPassword` | `userId`, `password` |
| `LinkOAuthIdentityCommand` | `auth.user.linkOAuthIdentity` | `userId`, `identityId`, `idToken` |
| `AuthenticateWithOAuthCommand` | `auth.user.authenticateWithOAuth` | `identityId`, `idToken` |
| `AuthenticateWithPasswordQuery` | `auth.user.authenticateWithPassword` | `email`, `password` |
| `UserFindQuery` | `auth.user.find` | optional `id`, optional `email` |
| `UserFindByOAuthIdentityQuery` | `auth.user.findByOAuthIdentity` | `issuer`, `subject` |

The plaintext password and the ID token stay on the in-process message. The persistence port receives the hash, never the plaintext. Nested payloads that are not dispatched on their own stay interfaces.

Command handlers use `@CommandHandler` and `transports: [new SyncTransportDeclaration()]`. Query handlers use `@QueryHandler` and implement `CqrsQueryHandler`. Each handler is `@injectable()`.

### Handlers own every decision

`CreateUserWithPasswordCommandHandler` normalizes the email and the password, rejects an invalid email, password, or role list with `UserInvalidError`, hashes the normalized password, and calls `createWithPassword`. `SetUserPasswordCommandHandler` throws `UserNotFoundError` when the user id is not a canonical UUID, then normalizes and checks the password the same way, hashes, and calls `setPassword`. PostgreSQL also accepts a UUID without hyphens or in braces, and the read-back in `UserManagementInputPort` would then reject the id the write accepted; `LinkOAuthIdentityCommandHandler` makes the same check before it verifies the token. An invalid replacement does not call the port, so the stored hash stays.

`CreateUserWithOAuthIdentityCommandHandler` calls the ID token port, requires `emailVerified === true`, normalizes the email, checks it and the roles, and calls `createWithOAuthIdentity` with the verified issuer and subject. A false or missing `emailVerified`, including the string `"true"`, a missing email, or an invalid email throws `UserInvalidError` and does not call the persistence port.

`LinkOAuthIdentityCommandHandler` verifies the token and calls `linkOAuthIdentity`. It does not require `emailVerified`. An explicit link is the caller attaching a provider to a user it has already authenticated. It lowercases the user id first, so the adapter's existing-link check and the re-read compare it with the stored id. Two concurrent links of the same pair to the same user make one insert break a unique index, so on `OAuthIdentityAlreadyUsedError` or `OAuthIssuerAlreadyLinkedError` the handler reads the pair again: linked to the requested user, it returns; otherwise the error propagates.

`AuthenticateWithOAuthCommandHandler` makes the whole sign-in decision. The persistence port has no sign-in method; it only stores what the handler asks for.

1. Verify the token. `OAuthProviderError` propagates.
2. `findByOAuthIdentity(issuer, subject)`. A stored pair returns without a write.
3. Require `emailVerified === true`, a string `email`, and `isValidEmail(normalizeEmail(email))`. Otherwise throw `AuthenticationFailedError`.
4. `findByEmail(normalizedEmail)`. No user throws `AuthenticationFailedError`.
5. When the user already has an identity at that issuer, compare its subject with the verified subject. The same subject means a concurrent sign-in linked the pair after step 2, so the handler returns without a write. A different subject throws `AuthenticationFailedError`.
6. `linkOAuthIdentity(user.id, identityId, issuer, subject)`. On `OAuthIdentityAlreadyUsedError` or `OAuthIssuerAlreadyLinkedError`, re-read `findByOAuthIdentity(issuer, subject)`. A stored pair means a concurrent sign-in linked it first, so the handler returns without a failure. No stored pair throws `AuthenticationFailedError`. A concurrent insert of the same pair violates both unique indexes, and PostgreSQL reports whichever it checks first, so the error class alone cannot tell a duplicate sign-in from another subject at that issuer. Other errors propagate.

Sign-in has one failure for every refused case. Returning `OAuthIssuerAlreadyLinkedError` from sign-in would tell an anonymous caller that this email has another account at that provider.

`AuthenticateWithPasswordQueryHandler` normalizes the email and the password and calls `findPasswordCredentialByEmail`. No credential, whether the email is unknown or the user has no password, calls `verify` against `dummyHash()` and then throws `AuthenticationFailedError`. A failed `verify` throws that same error. A match returns the credential's user. The handler does not tell the cases apart.

`UserFindQueryHandler` returns no user when `id` and `email` are both absent, or when `id` is not a UUID, without a read: the id column is a UUID. With one criterion it calls `findById` or `findByEmail` with the normalized email. With both it calls `findById` and returns the user only when its email equals the normalized email. `UserFindByOAuthIdentityQueryHandler` returns the port result.

### The input port dispatches, then reads

`UserManagementInputPort` injects the command bus, the query bus, `UuidV4Generator`, and `IdTokenClaimsReader`. It does not inject an output port.

- `createWithPassword` generates one user id, sends one `CreateUserWithPasswordCommand`, then sends one `UserFindQuery` for that id and returns the user.
- `createWithOAuthIdentity` generates one user id and one identity id, sends one `CreateUserWithOAuthIdentityCommand`, then finds the user id, not the identity id, and returns the user.
- `setPassword` sends one `SetUserPasswordCommand`, then sends one `UserFindQuery` for the supplied `userId` and returns the user.
- `linkOAuthIdentity` generates one identity id, sends one `LinkOAuthIdentityCommand`, then sends one `UserFindQuery` for the supplied `userId`, not the identity id, and returns the user. This also holds when the link was already present and the command wrote nothing.
- `authenticateWithPassword` sends one `AuthenticateWithPasswordQuery` and returns the user.
- `authenticateWithOAuth` generates one identity id and sends one `AuthenticateWithOAuthCommand`. When the command returns, it reads `iss` and `sub` with `IdTokenClaimsReader`, sends one `UserFindByOAuthIdentityQuery`, and returns that user. No user throws `AuthenticationFailedError`.
- `find` sends one `UserFindQuery` and returns the user or no user.

After a create, set-password, or link command, the follow-up find that returns no user throws `UserNotFoundError`. With the sync transport and one database the read follows the committed write, so this path is a guard, not an expected outcome.

`IdTokenClaimsReader` lives under `src/users/application/services`. `readIssuerAndSubject(idToken)` splits the token on `.`, requires three segments, decodes the middle one as base64url JSON, and returns its string `iss` and `sub`. Anything else throws `AuthenticationFailedError`. It does not check the signature and does not import `jose`. Reading without verification is safe here only because the command handler has just verified that exact string: a token the handler refused never reaches the reader. The reader is not exported, and the input port is its only user.

Commands return nothing, so the input port needs the issuer and subject from somewhere. The previous design called the ID token port from the input port, which broke the rule that input ports only send commands and queries, and verified every token twice. Reading the already-verified claims keeps one verification and keeps the input port on the buses.

`UuidV4Generator` uses `node:crypto` `randomUUID()`, the same role as the currency generator.

### Failures

Error classes live under `src/users/application/models/` and are part of the package export:

- `UserInvalidError` is the invalid-user failure.
- `UserEmailAlreadyUsedError` is the email-already-used failure.
- `UserNotFoundError` is the user-not-found failure.
- `OAuthIdentityAlreadyUsedError` is the oauth-identity-already-used failure.
- `OAuthIssuerAlreadyLinkedError` is the oauth-issuer-already-linked failure.
- `OAuthProviderError` is the oauth-provider failure.
- `AuthenticationFailedError` is the authentication failure.
- `TooManyAttemptsError` is the too-many-attempts failure of the self-service port. It carries `retryAfterSeconds`.
- `OAuthNonceStoreUnavailableError` is the failure of the self-service port when the nonce record cannot be read or written.
- `SelfServiceAttemptStoreUnavailableError` is the failure of the self-service port when the attempt counts cannot be read or written.
- `OAuthKeySetRefreshStoreUnavailableError` is the key-refresh-unavailable failure: the ID token port needed to fetch a key set again and Redis could not answer the refresh claim.

`EnvironmentInvalidError` lives under `src/env/application/models/` and is exported too. The ID token port throws `OAuthProviderError` or `OAuthKeySetRefreshStoreUnavailableError`. Handlers do not catch persistence errors, except the two the OpenID sign-in handler maps above.

### Password hashing is a port

`PasswordHasherOutputPort` has `hash(password)`, `verify(password, passwordHash)`, and `dummyHash()`. The identifier is `Symbol.for('auth.PasswordHasherOutputPort')`. The handlers pass the normalized password. `dummyHash()` returns the fixed hash a missing credential is checked against.

`PasswordHasherNodeAdapter` uses `node:crypto` `scrypt`. The salt is 16 random bytes. Parameters are `N = 16384`, `r = 8`, `p = 1`, and key length 64. The stored string is `scrypt$16384$8$1$<base64url salt>$<base64url hash>`. `verify` compares with `timingSafeEqual` and returns false when the string does not parse. It does not throw. The dummy hash uses those same parameters so a missing credential still pays for one scrypt. The dummy hash is not a password a caller set.

### ID token validation is a port

`OAuthIdTokenOutputPort.verify` returns `{ email, emailVerified, issuer, subject }`. The identifier is `Symbol.for('auth.OAuthIdTokenOutputPort')`. `email` is the raw claim when it is a string, otherwise `undefined`. `emailVerified` is true only when the claim is the boolean `true`.

Three adapter types do the work. Only the first implements a port. The other two are collaborators of that adapter, bound to themselves, because no handler calls them.

- `OAuthIdTokenJoseAdapter` (`src/users/adapter/jose/adapters`) implements the port and is the only type that imports `jose`. It receives the configured issuers from `EnvironmentService`.
- `OAuthProviderHttpClient` (`src/users/adapter/http/services`) reads provider documents with `fetch` and `AbortSignal.timeout(5000)`. It follows at most five redirects by hand and fails when a redirect leaves `https`, because `fetch` alone would follow a redirect to `http`.
- `OAuthProviderRedisCache` (`src/users/adapter/redis/services`) stores provider documents and signing keys in Redis.

`OAuthIdTokenJoseAdapter.verify` runs in this order. Every failure throws `OAuthProviderError` with the original error as `cause`, except an unanswered refresh claim in step 4.

1. Decode the header and payload without trusting the signature. A malformed token fails. An `iss` that is not a string, fails `isValidIssuer`, or is not code-point identical to a configured issuer fails without any request. This covers `http`, a query, a fragment, an unconfigured issuer, and a difference in case.
2. Get the metadata `{ issuer, jwksUri }` for `iss`: from the cache, or else from `OAuthProviderHttpClient.fetchMetadata(iss)` and then into the cache.
3. Get the key set `{ fetchedAt, keys }` for `jwksUri`: from the cache, or else from `OAuthProviderHttpClient.fetchKeySet(jwksUri)` and then into the cache.
4. `jwtVerify` with `createLocalJWKSet(keys)` and the options `issuer: iss`, `audience: clientId`, `requiredClaims: ['exp', 'iat']`, `algorithms: ['RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512', 'EdDSA']`, and `clockTolerance: 60`. OpenID Connect Core section 2 requires `exp` and `iat` in an ID token; without `requiredClaims`, `jose` would accept a token with no `exp` as one that never expires. `jose` accepts a string `aud` or an array that contains the client id. A token with no key that matches its header, while the key set is at least 30 seconds old, fetches the key set again, stores it, and verifies once more. Within 30 seconds it fails without a request. Before such a refetch the adapter claims it in Redis with `SET auth:oauth:jwks-refresh:<jwksUri> 1 NX PX 30000`, so one instance in the fleet refetches per 30 seconds even while fetches fail. A refused claim fails the token without a request, as a single instance would. Overlapping calls on one instance share the claim and the fetch in flight. When Redis cannot answer the claim, the cache throws `OAuthKeySetRefreshStoreUnavailableError` and the adapter lets it through instead of wrapping it in `OAuthProviderError`, so the caller sees an outage to retry, not a bad token. No request is made. The claim is a rate limit, so it fails closed as `docs/architecture/instances.md` requires; reading provider documents through the cache is a separate path and still falls back to the provider. It keeps the last fetched key set in memory and uses it while it is less than an hour old and newer than the one Redis returns, so a lost Redis write does not undo a refresh. The 30 seconds bound how often a stream of tokens with made-up key ids can make the service call the provider. The bound is shared by every instance through the key set's `fetchedAt` and the refresh claim in Redis, as `docs/architecture/instances.md` requires: a cooldown per instance would let a token fail on one instance and pass on another.
5. When `aud` is an array of more than one entry, `azp` must be present. When `azp` is present, it must equal the client id. This is OpenID Connect Core section 3.1.3.7.
6. A `sub` that fails `isValidSubject` fails.

`OAuthProviderHttpClient.fetchMetadata(issuer)`:

1. `GET openIdConfigurationUrl(issuer)`. A network error or the 5 second timeout fails without a second request.
2. When that response's status is not 200, `GET authorizationServerMetadataUrl(issuer)`. A network error, a timeout, or a status other than 200 fails.
3. The body of the 200 response must be a JSON object whose `issuer` is code-point identical to the issuer, with no Unicode normalization, and whose `jwks_uri` is an `https` URL. Otherwise fail. A 200 document that fails this check does not fall back. A wrong `issuer` signals a misconfigured or hostile provider, not a missing document.

`fetchKeySet(jwksUri)` does `GET jwksUri` with the same timeout, requires 200 and a JSON object with a `keys` array, and returns `{ fetchedAt: Date.now(), keys }`.

The fallback runs on a non-200 status only. Google answers both paths, while Microsoft Entra and Apple answer only the OpenID one; an authorization server that is not an OpenID provider may answer only RFC 8414. A timeout does not fall back, because a provider that is not answering would make the caller wait twice.

### Provider documents live in Redis

`OAuthProviderRedisCache` has `getMetadata(issuer)`, `setMetadata(issuer, metadata)`, `getKeySet(jwksUri)`, and `setKeySet(jwksUri, keySet)`. It stores JSON:

| Key | Value | Expiry |
| --- | --- | --- |
| `auth:oauth:metadata:<issuer>` | `{ issuer, jwksUri }` | 24 hours |
| `auth:oauth:jwks:<jwksUri>` | `{ fetchedAt, keys }` | 1 hour |
| `auth:oauth:jwks-refresh:<jwksUri>` | `1`, the refetch claim | 30 seconds |

A failed provider read is never stored. A read that throws, takes longer than 250 ms, or returns JSON of the wrong shape is a miss. A write that throws or takes longer than 250 ms is ignored. Redis is a cache: its outage costs latency, not sign-in.

Redis instead of memory in the process: every instance shares one read per expiry, a restart does not empty the cache, and key rotation fetched by one instance reaches all of them. The cost is a new service to run.

`AuthRedisContainerModule` lives under `src/redis/adapter/inversify/modules`. It binds `authRedisClientIdentifier` (`Symbol.for('auth.RedisClient')`) in singleton scope to a `redis` client built from `EnvironmentService.get().redisUrl`. The client sets `disableOfflineQueue: true`, so a command fails at once while disconnected instead of waiting. It sets `commandsQueueMaxLength: 1000`, so a slow server cannot grow the queue: a command over the cap fails and the cache falls back to the provider. It has an `error` listener, so a lost connection does not crash the process, and it starts `connect()` without awaiting it, so the service starts while Redis is down. Deactivation destroys the client at once: the cache holds nothing worth draining, and a graceful close could wait forever on a hung server.

### Persistence

`UserPersistenceOutputPort` is the port the handlers call. The identifier is `Symbol.for('auth.UserPersistenceOutputPort')`. Methods are `createWithPassword`, `createWithOAuthIdentity`, `setPassword`, `linkOAuthIdentity`, `findById`, `findByEmail`, `findByOAuthIdentity`, and `findPasswordCredentialByEmail`. `findPasswordCredentialByEmail` returns `{ passwordHash, user }` or `null`, in one read, so the hash and the user cannot come from different moments. The other finds return `User` or `null`, with `passwordSet` true when a credential row exists, and with identities and no hash.

`UserPersistencePrismaAdapter` implements the port, receives `PrismaClient` through `@injectPrismaClient`, and is the only type that imports the generated Prisma client.

```prisma
enum UserRole {
  admin
  member
}

model User {
  id                  String             @id @db.Uuid
  email               String             @unique @db.VarChar(254)
  roles               UserRole[]
  passwordCredential  PasswordCredential?
  oauthIdentities     OAuthIdentity[]
  created_at          DateTime           @default(now())
  updated_at          DateTime           @updatedAt
}

model PasswordCredential {
  userId       String @id @db.Uuid
  passwordHash String
  user         User   @relation(fields: [userId], references: [id])
}

model OAuthIdentity {
  id      String @id @db.Uuid
  issuer  String
  subject String @db.VarChar(255)
  userId  String @db.Uuid
  user    User   @relation(fields: [userId], references: [id])

  @@unique([issuer, subject])
  @@unique([userId, issuer])
}
```

Creating a user and its password row, or a user and its identity row, is one Prisma transaction. A password replace is one upsert. `setPassword` throws `UserNotFoundError` when the user id is not stored.

`linkOAuthIdentity(userId, identityId, issuer, subject)` runs in one transaction. A missing user throws `UserNotFoundError`. When that user already has that issuer and subject, it writes nothing. Otherwise it inserts the identity.

The adapter maps `P2002` on `email` to `UserEmailAlreadyUsedError`, on `(issuer, subject)` to `OAuthIdentityAlreadyUsedError`, and on `(userId, issuer)` to `OAuthIssuerAlreadyLinkedError`. It reads the constraint fields the way `CurrencyPersistencePrismaAdapter` does, from `meta.target` and from `meta.driverAdapterError`, because the Prisma Postgres driver adapter reports them there.

### Composition and the driving service

`UserContainerModule` binds each handler, `UuidV4Generator`, `IdTokenClaimsReader`, `OAuthProviderHttpClient`, and `OAuthProviderRedisCache` with `.toSelf().inSingletonScope()`. It binds the persistence port to the Prisma adapter, the hasher port to the Node adapter, the ID token port to the Jose adapter, the nonce port to `OAuthNonceRedisAdapter`, and the attempt port to `SelfServiceAttemptRedisAdapter`. It does not bind an input port, `UserService`, `OAuthIssuerService`, or `SelfServiceAttemptService`. `UserManagementContainerModule` binds `UserManagementInputPort` and `UserSelfServiceContainerModule` binds `UserSelfServiceInputPort`, each with `.toSelf().inSingletonScope()`. A driving service loads `UserContainerModule` and the one input port module it is allowed to use.

The package `index.ts` exports the domain types, the commands, the queries, the error types, `EnvironmentInvalidError`, `Environment`, `EnvironmentService`, both input ports, `EnvContainerModule`, `AuthPrismaContainerModule`, `AuthRedisContainerModule`, `UserContainerModule`, `UserManagementContainerModule`, and `UserSelfServiceContainerModule`. Handlers, adapters, the adapter collaborators, and `IdTokenClaimsReader` stay unexported.

The contract package `@pimiento/backend-auth-user-grpc` is `packages/backend/apps/auth/user-grpc`, scaffolded from `@pimiento/backend-price-currency-grpc`. `proto/auth/user/v1/user.proto` uses `package auth.user.v1` and `service UserService` with `CreateWithPassword`, `CreateWithOAuthIdentity`, `SetPassword`, `LinkOAuthIdentity`, `AuthenticateWithPassword`, `AuthenticateWithOAuth`, and `Find`. The user message carries `id`, `email`, `roles`, `password_set`, and identities of `issuer` and `subject`. `Find` takes an optional id and an optional email. A comment on `service UserService` states that the service is internal and that callers authorize each RPC. Generate the contract in that package. Do not generate it in the service.

The driving service `@pimiento/backend-auth-grcp` is `packages/backend/services/auth-grcp`, scaffolded from `@pimiento/backend-fulfillment-grcp`. It depends on the application and on the contract. `UserGrpcService` is `@Service` and one `@RPC` per method, and it injects `UserManagementInputPort`. It does not use a bus. Application errors propagate, as they do in the price service. `buildAuthGrpcContainer` loads the config module from `.env` and the five process variables, then env, Prisma, Redis, the user module, the user management module, and the buses from one `CqrsProvider`. `startAuthGrpcServer` reads the environment before it binds, so a bad issuer configuration stops startup. `turbo.json` lists the five `PIMIENTO_AUTH_*` variables on `start` and on `start:dev`, as fulfillment does. `start:dev` depends on `@pimiento/backend-tools#start:dev`. `.env.example` matches the application's.

`knip.ts` gains a `packages/backend/apps/auth/user-grpc` entry that ignores `ts-proto`, as the currency contract entry does.

### Admin creation is unreachable from HTTP

The requirement is absolute, so the design does not rest on one check. Four independent layers each stop an HTTP request from creating an admin:

1. **Request shape.** Each HTTP body has exactly its documented fields. A `roles` field, any unknown field, and any query string are 400 before the application runs. The OpenAPI contract sets `additionalProperties: false`.
2. **Input port signature.** The HTTP service calls `UserSelfServiceInputPort`, whose methods take no role. The port builds both create commands with the constant `[UserRole.member]`. No caller value reaches the role list.
3. **Container bindings.** `UserContainerModule` no longer binds `UserManagementInputPort`. `UserManagementContainerModule` binds it, and only the gRPC container loads that module. The HTTP container loads `UserSelfServiceContainerModule` instead, so resolving the management port there throws.
4. **Lint.** The HTTP service's `oxlint.config.ts` sets `no-restricted-imports` for `@pimiento/backend-auth-application` with `importNames` `UserManagementInputPort`, `UserManagementContainerModule`, `CreateUserWithPasswordCommand`, `CreateUserWithOAuthIdentityCommand`, and `UserRole`. A change that reaches for the role-taking path fails `pnpm run lint`. Specs and fixtures are exempt, so a test can return an admin user from a mocked port.

The ID token adapter keeps ignoring claims other than the ones it returns, so a `roles` claim in a token never reaches a command.

The command bus is still in the HTTP container, because `CqrsProvider` needs it to route the self-service commands. Layer 4 is what keeps HTTP code from sending a create command on it directly.

### Self-service input port

`UserSelfServiceInputPort` lives next to `UserManagementInputPort` and injects the command bus, the query bus, `UuidV4Generator`, and `IdTokenClaimsReader`. Its inputs are new interfaces under `src/users/application/models`:

```ts
export interface SelfServicePasswordCredentials {
  clientAddress: string;
  email: string;
  password: string;
}

export interface SelfServiceIdTokenCredentials {
  clientAddress: string;
  idToken: string;
  nonce: string;
}
```

Each method sends the attempt command first, then the nonce command when it has a token, then the same commands and queries the management port sends:

- `signUpWithPassword(credentials)`: `ConsumeSelfServiceAttemptCommand(signUpByClientAddress, clientAddress)`, then `CreateUserWithPasswordCommand(id, email, password, [UserRole.member])`, then finds the new id.
- `signUpWithOAuthIdentity(credentials)`: the sign-up attempt, `ConsumeOAuthNonceCommand(idToken, nonce)`, then `CreateUserWithOAuthIdentityCommand(id, identityId, idToken, [UserRole.member])`, then finds the new id.
- `authenticateWithPassword(credentials)`: `ConsumeSelfServiceAttemptCommand(signInByClientAddress, clientAddress)`, `ConsumeSelfServiceAttemptCommand(passwordSignInByEmail, email)`, then `AuthenticateWithPasswordQuery`.
- `authenticateWithOAuth(credentials)`: the sign-in attempt, the nonce command, then the same steps as `UserManagementInputPort.authenticateWithOAuth`.

The self-service port repeats the three OpenID sign-in steps of the management port instead of inheriting them: a base class would put both ports' surfaces in one place. The role list is a module constant in the self-service port so a reader sees it in one place.

`UserSelfServiceInputPort` is exported from the package. `UserSelfServiceContainerModule` and `UserManagementContainerModule` live under `src/users/adapter/inversify/modules` and are exported too.

### The ID token nonce is single use

`OAuthIdTokenClaims` gains `expiresAt`, the `exp` claim in seconds, and `nonce`, the string claim or `undefined`. `jwtVerify` already requires `exp`, so `expiresAt` is always set. The gRPC handlers ignore both.

`ConsumeOAuthNonceCommand` (`auth.user.consumeOAuthNonce`) carries `idToken` and `nonce`. `ConsumeOAuthNonceCommandHandler`, with `SyncTransportDeclaration`:

1. Verifies the token through the ID token port. `OAuthProviderError` propagates, so a token that fails is rejected before the nonce is recorded.
2. Requires `claims.nonce` to be code-point identical to `nonce`. Otherwise it throws `OAuthProviderError`.
3. Calls `OAuthNonceOutputPort.consume(issuer, nonce, expiresAt)`. `false` means the nonce was used, and the handler throws `OAuthProviderError`.

`OAuthNonceOutputPort` (`Symbol.for('auth.OAuthNonceOutputPort')`) has `consume(issuer, nonce, expiresAt): Promise<boolean>`. `OAuthNonceRedisAdapter` (`src/users/adapter/redis/adapters`) runs `SET auth:oauth:nonce:<issuer>:<nonce> 1 NX PXAT <ceil(expiresAt + 60) * 1000>` and returns whether Redis answered `OK`. The 60 seconds match the clock tolerance, so a nonce is remembered for as long as its token can pass verification. `exp` may be fractional and `jose` compares it with the current time floored to a whole second, so the expiry rounds up to the next whole second, which is also the integer `PXAT` needs. A Redis error or a call longer than 250 ms throws `OAuthNonceStoreUnavailableError`. Unlike the provider cache, the nonce record cannot fall back: a replay check that passes when Redis is down is no check.

The token is verified twice per HTTP ID token request, once by the nonce handler and once by the create or sign-in handler. With the provider documents in Redis, the second verification is a cache read and a signature check. Folding the nonce into the create and sign-in commands would verify once, but it would change the commands the gRPC service sends and duplicate the six-step sign-in handler.

The nonce is recorded before the create or sign-in command runs. A sign-up that then fails with `email-already-used` has spent its nonce. That is deliberate: the client starts a new authorization request, which costs the user one redirect, while recording after the write would let two concurrent requests with one token both get through.

### Attempt limits

`SelfServiceAttemptAction` is a domain enum (`signUpByClientAddress`, `signInByClientAddress`, `passwordSignInByEmail`). `SelfServiceAttemptService` (`src/users/domain/services`) holds the limit table from the spec and builds the counted value: an email goes through `UserService.normalizeEmail`, an IPv4 address and an IPv4-mapped IPv6 address become the IPv4 address, and another IPv6 address becomes its first four groups expanded. It uses `node:net` `isIPv4` and `isIPv6`, and no decorator.

`ConsumeSelfServiceAttemptCommand` (`auth.user.consumeSelfServiceAttempt`) carries `action` and `value`. Its handler, with `SyncTransportDeclaration`, builds the key `auth:attempt:<action>:<sha256 hex of the counted value>`, so Redis holds no email or address in clear, and calls `SelfServiceAttemptOutputPort.consume(key, windowMs)`, which returns `{ count, resetAt }`. The handler owns the limit, so the adapter only counts. A result over the limit throws `TooManyAttemptsError` carrying `retryAfterSeconds`, the remaining window rounded up.

`SelfServiceAttemptOutputPort` (`Symbol.for('auth.SelfServiceAttemptOutputPort')`) returns `{ count, resetAt }`. `SelfServiceAttemptRedisAdapter` runs `INCR`, `PEXPIRE <windowMs> NX`, and `PTTL` in one `MULTI`. A Redis error, a call longer than 250 ms, or a reply without a numeric count and remaining time throws `SelfServiceAttemptStoreUnavailableError`, and the HTTP API answers 503. There is no count in process memory: the service runs as many instances behind an autoscaling group, so a count per instance would multiply every limit by the number of instances and reset on each restart or scale-in. `docs/architecture/instances.md` states the rule for every service.

Every counted request counts, including a successful one. Counting only failures would need a second command after the query and a read before it, and without sessions a legitimate user signs in rarely.

### HTTP contract is schema first

The HTTP API uses the Inversify HTTP framework, as the Inversify framework docs describe: `@inversifyjs/http-core` controllers served by `@inversifyjs/http-hono`, OpenAPI from `@inversifyjs/http-open-api`, and request validation from `@inversifyjs/open-api-validation`. The OpenAPI docs come schema first: the JSON Schemas are the source, written by hand in the contract package, and the controllers and the validator read them. Nothing derives a schema from a TypeScript class, so this design uses no `@OasSchema` class.

`@pimiento/backend-http` is `packages/backend/libraries/http`, the HTTP counterpart of the gRPC contract package. It is the contract of the one HTTP service, so it belongs to no application: it sits with the shared libraries, `info.title` is `Pimiento API`, and later HTTP features add their schemas and tags to the same document. It holds the base OpenAPI 3.1 document `openapi/v1/openapi.json`, with `openapi` `3.1.1`, `info`, `tags` describing the `users` and `authentications` operation tags, and `components`. `paths` stay empty: `SwaggerUiProvider` builds them from the controller route decorators and their `@Oas*` decorators, as the framework expects. `components.schemas` has:

- `PasswordCredentials`: `email` and `password`, both `type: string`, both `required`.
- `IdTokenCredentials`: `idToken` `type: string`, and `nonce` `type: string` with `pattern` `^[A-Za-z0-9_-]{22,255}$`, both `required`.
- `User`: `id`, `email`, `roles` (`items.enum` `admin` and `member`), `passwordSet`, and `oauthIdentities` of `issuer` and `subject`.
- `Problem`: `type`, `title`, `status`, and `code` with the code enum from the spec.

Each request schema sets `additionalProperties: false`, so a `roles` field cannot pass. The document has no `components.responses`: `@OasResponse` accepts a response object, not a `$ref`, so the service describes each problem response with a constant whose schema is a `$ref` to `Problem`. `info.description` states that the API never creates an admin and that admins are created only through the internal gRPC service.

The package exports:

- `httpOpenApiObject`, the JSON document typed as `OpenApi3Dot1Object` from `@inversifyjs/open-api-types/v3Dot1`. The service passes it to `SwaggerUiProvider`.
- The request, user, and problem TypeScript types, generated into `src/generated/v1/schemas.ts` with `json-schema-to-typescript` by `scripts/generateOpenApi.mjs`, which also writes the typed document to `src/generated/v1/openApiObject.ts`. `build` runs that script, then `tsc`. `openapi-typescript` is not used: every release calls the TypeScript compiler API, which TypeScript 7 does not have. A frontend imports the same package.

The JSON file is the one source for the docs, the validation, and the types. A schema change is a contract change, reviewed in one file.

### HTTP driving service

`@pimiento/backend-http-service` is `packages/backend/services/http`, scaffolded from `@pimiento/backend-auth-grcp`. It is the one HTTP service of the repository: gRPC services and application packages may be many, but every HTTP API is a feature of this service, so clients consume one API. Auth is its first feature. Its listen variables are `PIMIENTO_HTTP_*` because they belong to the service, not to auth. The port is required, and `.env.example` sets 20021. It depends on the application, the HTTP contract, `@inversifyjs/http-core`, `@inversifyjs/http-hono`, `@inversifyjs/http-open-api`, `@inversifyjs/open-api-validation`, `@inversifyjs/open-api-types`, `ajv`, `ajv-formats`, `hono`, and `@hono/node-server`. `@inversifyjs/http-hono` 5.10.2 has a peer dependency on `hono` `^4.13.23`, so `hono` stays on 4.x until the adapter supports 5. The workspace `minimumReleaseAge` picks the newest 4.x that is at least a day old. `@scarf/scarf`, the telemetry postinstall of Swagger UI, is denied in `allowBuilds`.

Controllers, under `src/users/adapter/http/controllers`, inject `UserSelfServiceInputPort` only:

- `UserHttpController` is `@Controller('/v1/users')` with `@Post('/password')` and `@Post('/oauth')`, each `@StatusCode(HttpStatusCode.CREATED)`.
- `AuthenticationHttpController` is `@Controller('/v1/authentications')` with `@Post('/password')` and `@Post('/oauth')`, each answering 200.
- Each route has `@OasOperationId`, `@OasSummary`, `@OasTag`, `@OasRequestBody` with `required: true` and `content['application/json'].schema` set to `{ $ref: '#/components/schemas/PasswordCredentials' }` or `IdTokenCredentials`, and one `@OasResponse` per status it can answer: the success referencing `User`, each failure one of the service's problem response constants.
- The body parameter is `@ValidatedBody()`, so the body reaches the route only after it matches its schema. The client address parameter is `@ClientAddress()`, a custom parameter decorator that reads the address the middleware stored in the Hono context. The route calls the port and maps the user to the contract `User` type.

`startHttpServer` wires the framework in the order the docs require:

1. Build the container with the controllers bound.
2. `new SwaggerUiProvider({ api: { openApiObject: httpOpenApiObject, path: '/docs' }, ui: { title: 'Pimiento API' } })` and `provide(container)`. It serves Swagger UI at `GET /docs` and the generated document at `GET /docs/spec`, and fails on a duplicate operation.
3. Create a Hono app with the middleware below, and pass it as the `customApp` of `new InversifyHonoHttpAdapter(container, { logger }, app)`.
4. `adapter.useGlobalPipe(new OpenApiValidationPipe(swaggerProvider.openApiObject))` from `@inversifyjs/open-api-validation/v3Dot1`, and `adapter.useGlobalFilters(ProblemHttpErrorFilter)`.
5. `await adapter.build()`, then `serve({ fetch: app.fetch, hostname, port })` from `@hono/node-server`.

The Hono app's middleware, in order. It sits on the custom app, not in `applyGlobalMiddleware`, because the Inversify Hono adapter's global middleware wrapper drops the response a middleware returns, so a preflight or a 415 would never answer:

- A headers middleware that sets `Cache-Control: no-store` and `X-Content-Type-Options: nosniff` after `next()`, on every response, the docs included.
- `cors` from `hono/cors` with the allow list as an exact-match `origin` function, `allowMethods: ['POST']`, `allowHeaders: ['Content-Type']`, `maxAge: 600`, and `credentials: false`.
- `bodyLimit` from `hono/body-limit` with `maxSize: 16384`, whose `onError` answers the 413 problem.
- A request-shape middleware on the four operation paths that answers the 415 problem when the media type is not `application/json`, and the 400 problem when the URL has a query string. OpenAPI cannot forbid unknown query parameters, so this check stays in code.
- A client address middleware that reads `getConnInfo` from `@hono/node-server/conninfo` and, with trusted proxy hops above 0, walks `X-Forwarded-For` from the right as the spec describes. With fewer forwarded entries than hops it takes the leftmost one. It stores the address in the Hono context for `@ClientAddress()`. Hono has no trust-proxy setting.

Errors:

- `ProblemHttpErrorFilter` is a global `@CatchError()` filter under `src/problems/adapter/http/filters`. It returns `context.json(problem, status)` with `Content-Type: application/problem+json`. It maps `InversifyOpenApiValidationError` and a malformed JSON body to 400 `invalid-request`, the application errors to their codes, `TooManyAttemptsError` to 429 with `Retry-After`, `OAuthKeySetRefreshStoreUnavailableError`, `OAuthNonceStoreUnavailableError`, and `SelfServiceAttemptStoreUnavailableError` to 503, and anything else to 500 without its message. It logs the 500 cause. The framework's own `InversifyValidationErrorFilter` is not used, because it answers `{ message }` and leaks Ajv's schema paths.
- Not-found and method-not-allowed come from the Hono app's `notFound` handler, which runs when no route answered. It answers 405 with `Allow: POST` for the four operation paths and 404 otherwise. A fallback controller would also work, but `notFound` needs no catch-all route.
- An error thrown in the Hono middleware never reaches the Inversify filter, so the app's `onError` handler logs it and answers 500 `internal-error`.
- The filter logs through the `Logger` bound under `loggerServiceIdentifier`.

The docs do not show the OpenAPI validation pipe, `SwaggerUiProvider`, or a `customApp` on the Hono adapter, only on Express. The app spec checks each with `app.request()`, Hono's in-process request helper. All three work on Hono. The pipe coerces types for query parameters only, so a JSON number in the body is a 400, as the spec requires.

`HttpEnvironment` is `{ allowedOrigins, host, port, trustProxyHops }`, built by `HttpEnvironmentFromProcessEnvironmentBuilder` from the four `PIMIENTO_HTTP_*` variables under `src/env/application`, following the application env feature. The builder throws `HttpEnvironmentInvalidError` naming the variable for each rule in the HTTP configuration requirement. These variables live in the service, not the application environment, because the gRPC service has no use for them.

`buildHttpContainer` loads the config module, the application's `EnvContainerModule`, `AuthPrismaContainerModule`, `AuthRedisContainerModule`, `UserContainerModule`, and `UserSelfServiceContainerModule`, binds the buses from one `CqrsProvider` as the gRPC container does, and loads the HTTP env module, a module that binds the two controllers, and a module that binds the filter, in singleton scope. It binds the process logger under `loggerServiceIdentifier`. It never loads `UserManagementContainerModule`. `startHttpServer` reads both environments before it listens, so a bad configuration stops startup.

`.env.example` for the service:

```dotenv
PIMIENTO_AUTH_DATABASE_URL=postgresql://pimiento:pimiento@localhost:5432/pimiento_auth
PIMIENTO_AUTH_GRPC_HOST=127.0.0.1
PIMIENTO_AUTH_GRPC_PORT=50053
PIMIENTO_HTTP_ALLOWED_ORIGINS=http://localhost:5173
PIMIENTO_HTTP_HOST=127.0.0.1
PIMIENTO_HTTP_PORT=20021
PIMIENTO_HTTP_TRUST_PROXY_HOPS=0
PIMIENTO_AUTH_OAUTH_ISSUERS=
PIMIENTO_AUTH_REDIS_URL=redis://localhost:6379
```

The application environment still requires the two gRPC variables, so the HTTP service sets them without listening on them. See Open Questions.

`docs/architecture/http.md` states that an HTTP service is a public driving adapter on `@inversifyjs/http-core` and `@inversifyjs/http-hono`, that its OpenAPI contract is a schema-first package it imports and validates against, that it calls input ports, that it owns the checks the gRPC trust boundary gives the caller, and that it never exposes an operation that grants a role.

`docs/architecture/instances.md` states that every service runs as many instances behind an autoscaling group, that state a rule depends on (attempt counts, rate limits, used nonces, locks, sessions) lives in PostgreSQL or Redis and fails closed when that store is down, and that process memory holds only caches of data any instance can fetch again, calls in flight, and start-up configuration. `AGENTS.md` links it and states the rule.

### Dev tools

`packages/backend/tools/compose.yaml` gains an `auth-cache` service: a pinned `redis` alpine image, container name `pimiento-auth-cache`, port `127.0.0.1:6379:6379`, and a `redis-cli ping` healthcheck with the timing the Postgres service uses. It has no volume, because a cache can start empty. `start:dev` already runs `docker compose up --wait`, so the service starts with the database.

## Risks / Trade-offs

- [Write access to Redis can forge sign-ins] → A process that writes a key set or a `jwks_uri` into Redis makes the service accept tokens it signs. Redis stays on the private network, and production URLs carry credentials. Treat Redis access like the issuer configuration.
- [Auto-linking trusts the provider's verified email] → Sign-in links a new subject to the user with that email when `email_verified` is true. Configure only issuers that are authoritative for the emails they mark verified. Microsoft Entra omits `email_verified`, so its tokens never auto-link.
- [The input port reads claims without a signature check] → Only after the command handler verified the same string, and the reader is not exported.
- [A provider outage blocks first reads] → Cached documents and keys keep sign-in working for up to their expiry. Past that, each sign-in through that provider waits up to 5 seconds and fails. Failures are not cached, so recovery is picked up on the next request.
- [A Redis outage adds latency] → Each sign-in reads the provider directly, two requests, until Redis returns.
- [Key rotation inside the 30 second window] → A token signed with a key published less than 30 seconds after the last key fetch fails once. The caller can retry.
- [Key rotation during a Redis outage] → The refetch claim fails closed, so a token signed with a key the reused keys lack fails with a retryable store failure, 503 over HTTP, until Redis returns. Tokens signed with known keys keep working, because provider documents still fall back to the provider.
- [Google documents `email_verified` as the string `"true"` in one sample] → The spec requires the JSON boolean. A string does not create or link. Widen the check only if a real token needs it.
- [Google sometimes puts `accounts.google.com` in `iss` without the scheme] → The check is exact against the configured issuer and the metadata `issuer`, which Google publishes as `https://accounts.google.com`. The scheme-less value fails.
- [scrypt on sign-in is slow by design] → Parameters stay at the Node defaults (`N = 16384`). A missing credential still runs one verify so the failure matches a wrong password. The caller limits attempts.
- [NFKC changes a few passwords] → A ligature such as `ﬁ` becomes `fi`. Normalization runs on set and on sign-in, so the user signs in with what they typed.
- [No local auth database container] → `.env.example` points at `pimiento_auth` on the shared dev Postgres. An operator provisions production.
- [Public sign-up reveals whether an email is stored] → `email-already-used` answers that question for anyone. The per-address sign-up limit bounds how fast. Hiding it needs email confirmation, which this change does not have.
- [The per-email limit lets anyone lock a user out of password sign-in for 15 minutes] → That is the cost of stopping a distributed guess at one account. ID token sign-in is not limited per email.
- [A wrong trusted proxy hop count] → Too low counts every request as the proxy's address and locks everyone out together. Too high lets a client choose its address through `X-Forwarded-For`. Deployments set it to the number of proxies they run.
- [Direct access past the proxies] → With hops above 0, a client that reaches the service without a proxy chooses the address it is counted as. The Migration Plan requires the service to be reachable only from the last proxy.
- [Redis down blocks every HTTP operation] → The nonce record and the attempt counts both fail closed with 503. Counting in memory instead would let N instances allow N times each limit, so an outage of the shared store is an outage of the public API.
- [A nonce record ends with its token] → The record lasts until 60 seconds after the expiration of the token that used the nonce, so every token that expires by then is refused. A later token from the same issuer with the same nonce and a later expiration, which only a new or reissued authentication produces, is accepted once after the record ends. Each token stays single use. Keeping the record longer would need a cap on accepted token lifetimes, and providers do not agree on one.
- [Two verifications per HTTP ID token request] → The second one reads cached provider data. See the nonce decision.
- [First OpenID sign-in over HTTP can link a new identity to an admin] → Linking is not creating, so HTTP follows the same rule as gRPC, and admins can add a provider by signing in. Someone who controls a provider account with an admin's verified email signs in as that admin. The mitigation is the existing one: configure only issuers that are authoritative for the emails they mark verified.
- [A sign-in over HTTP returns the user and nothing else] → Without a session, the client cannot use the result to call anything yet. It is the base a session change builds on.

## Migration Plan

This is a new package set. Provision Redis and the auth database, deploy the migration that creates `User`, `PasswordCredential`, and `OAuthIdentity`, then start the auth gRPC service with the five environment variables set. Rollback is stopping the service and dropping those tables. No existing table changes. The Redis keys expire on their own.

The HTTP service needs no migration. Start it behind a TLS-terminating proxy with `PIMIENTO_HTTP_TRUST_PROXY_HOPS` set to the number of proxies. Each trusted proxy appends the address it received the connection from to `X-Forwarded-For`; the first one replaces any value the client sent, or appends to it, but never drops its own entry. The service listens on a private interface reachable only from the last proxy, because a client that reaches it directly could write the entries the hop count trusts. Rollback is stopping it. Moving `UserManagementInputPort` out of `UserContainerModule` ships with the gRPC container change in the same release.

## Open Questions

- Should the gRPC listen address move out of the application environment, so the HTTP service stops setting `PIMIENTO_AUTH_GRPC_HOST` and `PIMIENTO_AUTH_GRPC_PORT`? That changes the gRPC service and is left for a follow-up.
