# Design

## Context

See `proposal.md` for why. The requirements are `specs/user/spec.md`, `specs/access-token/spec.md`, and `specs/user-http-api/spec.md`.

`route-store-http-through-grpc` added `@pimiento/backend-grpc`, the AIP-193 failure model, and the gateway's mapping by `ErrorInfo` domain and reason. This change applies the same model to auth. `AccessTokenInputPort` and `UserSelfServiceInputPort` already exist in `@pimiento/backend-auth-application`, and the HTTP service calls them in process. The auth gRPC service exposes only `UserService`, which drives `UserManagementInputPort`, and it has no error filter.

## Goals / Non-Goals

**Goals:**

- Every HTTP operation keeps its status codes, codes, and headers, now served by the auth gRPC service.
- The HTTP service loads no application package and reads no `PIMIENTO_AUTH_*` or `PIMIENTO_MAIL_*` variable.
- Every auth gRPC failure names itself, `UserService` included.

**Non-Goals:**

- Changing an auth rule, a limit, or a message, or the auth database, Redis keys, or mail.
- A gRPC contract for mail. Mail stays inside the auth service.
- TLS, retries, or idempotency keys between the gateway and the auth service.

## Decisions

### One proto package, three services, one reason enum

The new services live in `auth.user.v1`, next to `UserService`, in `access_token.proto` and `user_self_service.proto`, so the contract package stays `@pimiento/backend-auth-user-grpc` and every failure of the package shares the domain `auth.user.v1` and one `UserErrorReason` enum (declared in `user.proto`). A separate package per service would give the gateway three domains for reasons that overlap, such as `TOO_MANY_ATTEMPTS`, and three contract packages to build.

`VerifyEmail` already names a `UserService` RPC with its messages, so the self-service request is `SelfServiceVerifyEmailRequest`. Sign-in answers an `AccessTokenGrant` message (`access_token`, `expires_at` as a `google.protobuf.Timestamp`, `user`).

### The auth service filter is a table

`UserGrpcErrorFilter` maps 17 error classes. It keeps a readonly table of error class, status code, details text, and reason, and handles `TooManyAttemptsError` apart because it adds `retryAfterSeconds`. `OAuthProviderError` carries a provider message, which never reaches the details: the details text is the table's fixed `invalid id token`. Any other error is logged and answered `INTERNAL('internal error')` without metadata. The filter decorates `UserGrpcService`, `UserSelfServiceGrpcService`, and `AccessTokenGrpcService`.

The service now receives a logger, like the store service, and loads `AccessTokenContainerModule` next to the modules it already loads. It already loads Redis, Prisma, and mail.

### The gateway binds the auth clients once

`AuthGrpcClientContainerModule` binds `AccessTokenServiceClient` and `UserSelfServiceClient` as singletons built from `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS`, because the user controllers and the store controller both call `AccessTokenServiceClient`. Controllers call each RPC with `callGrpcUnary`:

| RPC | Deadline |
| --- | --- |
| `SignInWithOAuth`, `SignUpWithOAuthIdentity` | 20 s |
| Every other auth RPC | 5 s |

Verifying an ID token can make three provider requests of up to 5 seconds each: the OpenID configuration, the authorization server metadata fallback, and the key set. A 5 second deadline would answer a slow provider with 503 where the user spec requires `invalid-id-token`. 20 seconds is those three plus 5 seconds for the rest of the call.

`buildHttpUser` and `buildHttpAuthentication` read the reply messages and throw when a message the operation always returns is missing, which the filter answers as a logged 500. Roles come over the wire as strings. A role the HTTP schema does not list is dropped, so a role added to the auth service cannot break the response schema. The HTTP API never authorizes by those roles: admin checks are `AuthenticateAdmin`.

### The gateway maps every auth reason

`problemCodeByReasonByGrpcErrorDomain` gains the `auth.user.v1` table, typed as a record over `UserErrorReason`. `USER_NOT_FOUND`, `OAUTH_ISSUER_ALREADY_LINKED`, and `EMAIL_ALREADY_VERIFIED` come only from user management or are absorbed by the self-service port, so they map to `undefined` explicitly: the table stays exhaustive, and such a failure is logged and answered by its status like any unexpected one.

The problem filter adds `WWW-Authenticate: Bearer` whenever the code is `authentication-required`, and `Retry-After` from `RetryInfo`. Without in-process errors, its only non-gRPC case is the OpenAPI validation error.

### Lint keeps the admin boundary

The HTTP service used to forbid the management input port and its commands. It now forbids `@pimiento/backend-auth-application` and `@pimiento/backend-mail-application` entirely, and `UserServiceClient` and `UserServiceService` from the auth contract, so no HTTP operation can reach the RPCs that create users with roles.

### The applications drop the in-process wiring

Two pieces of wiring existed only because the HTTP service loaded applications in process:

- The store bound its `PrismaClient` under `Symbol.for('store.PrismaClient')`, because `@injectPrismaClient` reads one global symbol and the HTTP process loaded the auth client too. Each process now loads one Prisma application, so `StorePrismaContainerModule` extends `PrismaContainerModule` with the factory options, as `AuthPrismaContainerModule` does, and `StorePersistencePrismaAdapter` uses `@injectPrismaClient`. The library binds the client without a scope, so each resolution builds a client. The store's one Prisma adapter is a singleton and resolves it once, as in every other application.
- The auth application bound `UserManagementInputPort` in `UserManagementContainerModule` and `UserSelfServiceInputPort` in `UserSelfServiceContainerModule`, so the HTTP container could load self-service without management. Only the auth gRPC service loads them now, and it loads both, so `UserContainerModule` binds them, as `ServiceZoneContainerModule` binds its input port. `UserSelfServiceInputPort` still needs `AccessTokenGenerator`, which `AccessTokenContainerModule` binds.

The self-service rules themselves stay in the auth application: attempt limits, nonces, member-only sign-up, and mail are domain behavior, now served by `UserSelfService`.

The HTTP service's lint forbids `@pimiento/backend-*-application` by pattern, so a new application is covered without a config change. Specs are no longer exempt: nothing in the HTTP service imports an application.

## Risks / Trade-offs

- [Every authenticated operation adds a network hop for the token check] → The check was already a Redis read plus a database read. The hop is on the private network, under the 5 second deadline.
- [A sign-in that times out may have issued a token] → The caller retries, and the unused token expires after 7 days. A sign-up that times out may have stored the user, and its retry answers `email-already-used`, like the store create.
- [The auth service is now a hard dependency of every operation that needs a caller] → It was already: those operations needed the auth database and Redis. An outage answers 503, which the OpenAPI document declares.
- [Dropping unknown roles hides a contract change] → The roles in the HTTP schema are informational. A new role needs a schema change anyway, and the auth contract's roles stay strings.

## Migration Plan

Deploy the auth gRPC service with the new services and the filter first: `UserService` callers get the same status codes plus a trailer, and the new services are unused until the gateway calls them. Then set `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS` on the HTTP service and deploy it. Its `PIMIENTO_AUTH_*` and `PIMIENTO_MAIL_*` variables can then be removed. Rollback is redeploying the previous HTTP service with those variables.
