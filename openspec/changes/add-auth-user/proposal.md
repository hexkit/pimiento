# Proposal

## Why

People need an account before they can use the app. An account is a user with an email, at least one role, and a way to sign in: a password, an OpenID provider, or both. The provider is an OpenID Connect provider identified by its issuer. The system finds the provider's settings through [OpenID Connect Discovery](https://openid.net/specs/openid-connect-discovery-1_0.html), and falls back to [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) authorization server metadata. The user at that provider is the OpenID Connect `sub` from an ID token.

## What Changes

- Add the auth application package `@pimiento/backend-auth-application` at `packages/backend/apps/auth/application`, with the user as its first feature. A password credential and an OpenID identity are child records of that user.
- A caller creates a user with an email, one or more roles, and either a password or an ID token. A user is not created by a first sign-in. Roles are the closed set `admin` and `member`. A user with no role is rejected.
- Email is stored in lowercase and is unique. The password is normalized with Unicode NFKC, its length is counted in code points, and it is stored only as a hash. A later read returns whether a password is set, and it does not return the password or the hash.
- An OpenID identity is the ID token `iss` and `sub`. `iss` must be a configured issuer, the token `aud` must contain the client id configured for that issuer, and a token with several audiences must name that client id in `azp`. The system reads the issuer's OpenID configuration, falls back to its RFC 8414 metadata when the provider has no OpenID configuration, and validates the token with the issuer's signing keys. `(issuer, subject)` belongs to one user. A user has at most one identity per issuer.
- Provider metadata and signing keys are kept in Redis and shared by every running instance, so a sign-in does not wait on the provider each time. A provider request times out after 5 seconds. A Redis outage falls back to the provider.
- A malformed issuer configuration stops the service at startup.
- A caller can add a password to a user who signed up with a provider, and can link a provider to a user who signed up with a password.
- Password sign-in returns the user when the password matches. An unknown email, a wrong password, and a user with no password are the same failure. Provider sign-in returns the user when `(issuer, subject)` is already linked. When the subject is new, the email claim is verified, that email belongs to a stored user, and that user has no identity at that issuer, the system links the identity to that user. Otherwise it stores nothing and does not create a user.
- Add the user gRPC contract `@pimiento/backend-auth-user-grpc` at `packages/backend/apps/auth/user-grpc`, and the auth gRPC service `@pimiento/backend-auth-grcp` at `packages/backend/services/auth-grcp`. The service calls the user input port. The listen address, the database, Redis, and the allowed issuers come from the environment.

## Trust Boundary

The auth gRPC service is internal, as the trust boundary in `docs/architecture/grpc.md` describes. It does not authenticate or authorize its caller: whoever reaches the port can create an admin, set any user's password, link any identity, and find any user. The caller is an internal backend process, such as a public API gateway. That caller performs these checks before each call:

- `CreateWithPassword`: the end user may sign up, and only an authenticated admin may request the `admin` role.
- `CreateWithOAuthIdentity`: the end user may sign up, only an authenticated admin may request the `admin` role, and the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `SetPassword`: the end user is authenticated as that user and has confirmed the current password when one is set, or has completed a password reset that the caller owns.
- `LinkOAuthIdentity`: the end user is authenticated as that user, and the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `AuthenticateWithPassword`: the caller limits attempts per email and per client.
- `AuthenticateWithOAuth`: the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `Find`: the caller shows a result only to an end user who may see that user.

## Capabilities

### New Capabilities

- `user`: Create a user with a password or an OpenID identity, require roles, link the other sign-in method, and authenticate with either method.

### Modified Capabilities

- None.

## Impact

- New package `@pimiento/backend-auth-application` (`packages/backend/apps/auth/application`): domain model, commands and queries, handlers, ports, a Prisma adapter, the ID token adapter with its HTTP client and Redis cache, env, Prisma, and Redis container modules, and a feature container module. Layout follows `@pimiento/backend-fulfillment-application`.
- New `User`, `PasswordCredential`, and `OAuthIdentity` tables and a Prisma migration. `created_at` and `updated_at` stay on the user row.
- The auth application environment carries `PIMIENTO_AUTH_DATABASE_URL`, `PIMIENTO_AUTH_GRPC_HOST`, `PIMIENTO_AUTH_GRPC_PORT`, `PIMIENTO_AUTH_OAUTH_ISSUERS`, and `PIMIENTO_AUTH_REDIS_URL`. Each issuer entry is an issuer URL and the client id whose audience that issuer's ID tokens must carry.
- New contract package `@pimiento/backend-auth-user-grpc` (`packages/backend/apps/auth/user-grpc`): the protobuf contract. Generate it there. The driving service imports the generated types and does not generate them.
- New package `@pimiento/backend-auth-grcp` (`packages/backend/services/auth-grcp`): a gRPC service adapter, a container module, and a server. Layout follows `@pimiento/backend-fulfillment-grcp`. `start` runs the service and `start:dev` also starts the backend dev tools.
- `packages/backend/tools/compose.yaml` gains a Redis service for local development.
- `docs/architecture/grpc.md` and `AGENTS.md` state that gRPC services are internal and that the caller owns authentication and authorization.
- No local auth database container. `.env.example` points at the `pimiento_auth` database on the shared dev Postgres, as price points at `pimiento_price`.
- No session or application-issued token. No authorization-code redirect. The caller submits the ID token. No provider that does not issue an ID token.
