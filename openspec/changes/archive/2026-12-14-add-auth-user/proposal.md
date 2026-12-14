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
- Add a public HTTP REST API for anonymous callers such as browsers: the OpenAPI contract `@pimiento/backend-http` at `packages/backend/libraries/http`, and the single public HTTP service `@pimiento/backend-http-service` at `packages/backend/services/http`, which later HTTP APIs join as features instead of new services. It offers sign-up and sign-in with a password or an ID token, and nothing else. Find, set-password, and link stay on gRPC until a session change lets the HTTP API know who the end user is.
- The HTTP API never creates an admin. Every user it creates has exactly the role member. It reads no role from a request or an ID token, rejects a request that names one, and offers no operation that adds a role. Only an internal gRPC caller creates an admin. The HTTP service cannot reach the use case that accepts roles: it depends on a self-service input port with no role parameter, its container does not bind the management input port, and lint forbids importing it.
- The HTTP API is the caller the trust boundary describes, so it performs those checks itself. It requires a nonce with each ID token, checks it against the token's `nonce` claim, and accepts each nonce once. It limits sign-up and sign-in attempts per client address, and password sign-in attempts per email.

## Trust Boundary

The auth gRPC service is internal, as the trust boundary in `docs/architecture/grpc.md` describes. It does not authenticate or authorize its caller: whoever reaches the port can create an admin, set any user's password, link any identity, and find any user. The caller is an internal backend process, such as back-office tooling that operators run. The public HTTP API is not a gRPC caller: it runs the self-service use cases in its own process and never calls these RPCs. The gRPC caller performs these checks before each call:

- `CreateWithPassword`: the caller is an internal process allowed to create users, and an operator it has authenticated requested the roles. This RPC is the only way to create an admin.
- `CreateWithOAuthIdentity`: the caller is an internal process allowed to create users, an operator it has authenticated requested the roles, and the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `SetPassword`: the end user is authenticated as that user and has confirmed the current password when one is set, or has completed a password reset that the caller owns.
- `LinkOAuthIdentity`: the end user is authenticated as that user, and the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `AuthenticateWithPassword`: the caller limits attempts per email and per client.
- `AuthenticateWithOAuth`: the ID token comes from an authorization-code redirect the caller ran, with its `nonce` checked.
- `Find`: the caller shows a result only to an end user who may see that user.

The HTTP service is public. It authenticates no end user, because it issues no session, so it offers only the operations an anonymous caller may run, and it performs the checks above for them itself:

- Sign-up with a password or an ID token creates a member, never an admin, and counts against a per-address limit.
- Sign-up and sign-in with an ID token require a nonce the client generated for that authorization request. The token's `nonce` claim must match it, and the nonce is accepted once.
- Sign-in counts against a per-address limit, and password sign-in also against a per-email limit.

## Capabilities

### New Capabilities

- `user`: Create a user with a password or an OpenID identity, require roles, link the other sign-in method, and authenticate with either method.
- `user-http-api`: A public HTTP REST API that signs up members and signs in users with a password or an ID token, checks ID token nonces, limits attempts, and never creates an admin.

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
- The auth application gains a self-service input port, two commands for the ID token nonce and the attempt limits, their output ports, and Redis adapters. `UserContainerModule` stops binding `UserManagementInputPort`. `UserManagementContainerModule` binds it, and `UserSelfServiceContainerModule` binds the self-service port. The gRPC service loads the management module.
- New contract package `@pimiento/backend-http` (`packages/backend/libraries/http`): the schema-first OpenAPI 3.1 contract of the whole HTTP API, which later HTTP features extend. Its hand-written JSON Schemas are the source for the docs, the request validation, and the TypeScript types. Generate the types there. The driving service imports the document and the types and does not generate them.
- New package `@pimiento/backend-http-service` (`packages/backend/services/http`): controllers on the Inversify HTTP framework (`@inversifyjs/http-core` with the `@inversifyjs/http-hono` adapter), OpenAPI docs from `@inversifyjs/http-open-api` at `/docs`, body validation against the contract with `@inversifyjs/open-api-validation`, a problem-details error filter, its own environment for `PIMIENTO_HTTP_HOST`, `PIMIENTO_HTTP_PORT`, `PIMIENTO_HTTP_TRUST_PROXY_HOPS`, and `PIMIENTO_HTTP_ALLOWED_ORIGINS`, a container, and a server. `start` runs the service and `start:dev` also starts the backend dev tools.
- The HTTP API needs Redis for the nonce record and the attempt counts. The services run as many instances behind an autoscaling group, so neither can live in process memory. A Redis outage fails all four operations with 503.
- New `docs/architecture/instances.md` states that every service runs as many instances, that state a rule depends on lives in PostgreSQL or Redis and fails closed, and what process memory may hold. `AGENTS.md` links it and states the rule.
- New `docs/architecture/http.md` describes a public HTTP service and its trust boundary. `AGENTS.md` names the HTTP contract and states that admin creation is gRPC-only.
- No session or application-issued token. No authorization-code redirect. The client submits the ID token and the nonce it sent to the provider. No provider that does not issue an ID token.
