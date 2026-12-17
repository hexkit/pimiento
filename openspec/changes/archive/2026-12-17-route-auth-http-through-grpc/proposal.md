# Proposal

## Why

After `route-store-http-through-grpc`, the HTTP service still loads the auth and mail applications in process: it holds the auth database, the auth Redis, and an SMTP transport, and calls `AccessTokenInputPort` and `UserSelfServiceInputPort` on its own buses. The auth gRPC service exposes only the internal user management RPCs, and it answers every failure without a reason, so the gateway could not map them to the HTTP API's codes.

This change gives the auth gRPC contract the RPCs the public API needs, gives every auth failure a reason, and moves the HTTP service's user, sign-in, and access token operations onto the auth gRPC service. The HTTP service then loads no application package. The concept is the user of the `auth` application, owned by `@pimiento/backend-auth-application` and exposed by `@pimiento/backend-auth-grcp`.

## What Changes

- The auth contract `@pimiento/backend-auth-user-grpc` (package `auth.user.v1`) gains:
  - `AccessTokenService` with `Authenticate`, `AuthenticateAdmin`, and `SignOut`, and the `AccessTokenGrant` message.
  - `UserSelfService` with `SignUpWithPassword`, `SignUpWithOAuthIdentity`, `SignInWithPassword`, `SignInWithOAuth`, `VerifyEmail`, `RequestEmailVerification`, `ResetPassword`, and `RequestPasswordReset`. Each request names the end user's client address, which the attempt limits count.
  - A `UserErrorReason` enum shared by the three services of the package, and the exported domain `auth.user.v1`.
- The auth gRPC service serves both new services and answers every expected failure of all three, `UserService` included, with a canonical status, an `ErrorInfo`, and, for an attempt limit, a `RetryInfo`. Until now `UserService` answered every failure as an unreasoned error.
- The HTTP service calls `AccessTokenService` for the bearer check of every operation that needs a caller, stores included, and for sign-out and the current user, and calls `UserSelfService` for sign-up, sign-in, email verification, and password reset. It maps each failure by its domain and reason, as the store operations do.
- The HTTP service drops the auth and mail applications, its CQRS buses, and the `PIMIENTO_AUTH_*` and `PIMIENTO_MAIL_*` variables, and reads `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS`. Lint forbids importing the auth and mail applications and the management `UserServiceClient`.
- An auth service that cannot be reached or does not answer in time is 503 `service-unavailable` on every operation. An auth database outage stays 500 `internal-error`.
- The applications drop the wiring that only an in-process HTTP service needed. The store binds its Prisma client with `@inversifyjs/prisma` and injects it with `@injectPrismaClient`, like every other application, now that no process loads two Prisma applications. The auth `UserContainerModule` binds both user input ports again, and `UserManagementContainerModule` and `UserSelfServiceContainerModule` are removed.
- Lint in the HTTP service forbids every `@pimiento/backend-*-application` package, in specs too.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `user`: the user, self-service, and access token operations are served over gRPC, and every gRPC failure carries a reason.
- `access-token`: authenticate, admin access, and sign-out are served over gRPC.
- `user-http-api`: the operations call the auth gRPC service, and its outages are 503.

## Impact

- Depends on `add-access-tokens` (it adds the `access-token` capability) and on `route-store-http-through-grpc` (it adds `@pimiento/backend-grpc` and the gateway's failure mapping). Archive both first.
- `@pimiento/backend-auth-user-grpc`: two new proto files, `UserErrorReason`, `userErrorDomain`, and `stringEnums=true` in `generate:proto`.
- `@pimiento/backend-auth-application`: `UserContainerModule` binds `UserManagementInputPort` and `UserSelfServiceInputPort`. `UserManagementContainerModule` and `UserSelfServiceContainerModule` are no longer exported. This reverses step 3 of the migration in the archived `add-auth-user` design.
- `@pimiento/backend-store-application`: `StorePrismaContainerModule` extends `PrismaContainerModule`, and the store identifier `Symbol.for('store.PrismaClient')` is gone. Depends on `@inversifyjs/prisma`. This replaces the binding the `add-store` design describes.
- `@pimiento/backend-auth-grcp`: `AccessTokenGrpcService`, `UserSelfServiceGrpcService`, `UserGrpcErrorFilter` on all three services, a logger, and the access token container module of the auth application. Depends on `@pimiento/backend-grpc`.
- `@pimiento/backend-http-service`: every controller calls a gRPC client. The package drops `@pimiento/backend-auth-application`, `@pimiento/backend-mail-application`, `@pimiento/backend-common`, and `@inversifyjs/framework-cqrs`.
- `@pimiento/backend-http`: no schema change. The 503 descriptions of the operations name the auth service.
- Deploy: the auth gRPC service must serve the new RPCs at `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS` before the HTTP service is deployed. The auth service needs the mail and auth variables the HTTP service had; it already reads them.
- Docs: `AGENTS.md`, `docs/architecture/index.md`, and `docs/architecture/backend/{index,grpc,hexagonal,http}.md`.
