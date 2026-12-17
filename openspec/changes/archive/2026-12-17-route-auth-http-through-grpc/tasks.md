# Tasks

## 1. Auth contract

- [x] 1.1 Add `UserErrorReason` to `proto/auth/user/v1/user.proto`, with the comments naming each reason's status, and describe the failure model above `UserService`. Add `access_token.proto` (`AccessTokenService`, `AccessTokenGrant`) and `user_self_service.proto` (`UserSelfService`) in `auth.user.v1`. Compile all three and add `stringEnums=true` in `generate:proto`. Export the new messages, clients, services, `UserErrorReason`, and `protobufPackage as userErrorDomain`. Add `src/index.spec.ts` with each path of the two new services, the domain, and each reason's string. Verify with `pnpm --filter @pimiento/backend-auth-user-grpc run build` and `pnpm --filter @pimiento/backend-auth-user-grpc exec vitest run`.

## 2. Auth gRPC service

- [x] 2.1 Add the logger identifier, bind the logger in `buildAuthGrpcContainer`, and pass it from `startAuthGrpcServer`. Load `AccessTokenContainerModule`. Update both specs. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run src/adapter src/server`.
- [x] 2.2 Add `UserGrpcErrorFilter` as `design.md` describes and apply it to every service. Spec: one row per mapped error asserting code, details, and metadata; the `OAuthProviderError` message kept out of the details; the retry delay; an unexpected `Error` and a thrown string, logged and without metadata. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run src/users/adapter/grpc/filters`.
- [x] 2.3 Extract `buildUserMessage`, add `buildAccessTokenGrantMessage`, `AccessTokenGrpcService`, `UserSelfServiceGrpcService`, their container modules, and fixture classes. Specs: each calculation, and each RPC answering and propagating a rejection. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run` and `pnpm --filter @pimiento/backend-auth-grcp run lint`.

## 3. HTTP service

- [x] 3.1 Add `authGrpcAddress` from the required `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS` to the HTTP environment, its fixtures, and specs, `.env.example`, `turbo.json`, and `buildHttpContainer`. Remove the `PIMIENTO_AUTH_*` and `PIMIENTO_MAIL_*` names. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/env`.
- [x] 3.2 Add `AuthGrpcClientContainerModule` and the auth deadlines, and its spec mocking both client constructors. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/users/adapter/inversify`.
- [x] 3.3 Make every user controller and the store controller call the auth clients through `callGrpcUnary`, and `buildHttpUser` and `buildHttpAuthentication` read the reply messages. Move `answerGrpcUnaryWith` and `failGrpcUnaryWith` to a shared test module. Specs: each method's request and deadline, its result, and a propagated failure; a missing user or grant, an unknown role. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/users src/stores`.
- [x] 3.4 Add the `auth.user.v1` table, the auth `GrpcServiceErrorFixtures`, and `WWW-Authenticate` for `authentication-required`, and remove the in-process errors from the problem filter. Specs: every auth reason in `findGrpcProblemCode`; each mapped auth failure, the challenge, the retry delay, and an unmapped reason in the filter. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/problems`.
- [x] 3.5 Stop loading the auth, mail, and CQRS modules in `buildHttpContainer` and validating their environments in `startHttpServer`. Drop the auth and mail applications, `@pimiento/backend-common`, and `@inversifyjs/framework-cqrs` from `package.json`, add `@pimiento/backend-auth-user-grpc`, and update the lint restrictions. Move `buildHttpApp.spec.ts` to client mocks and add an unreachable auth service case. Update the 503 descriptions. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run` and `pnpm --filter @pimiento/backend-http-service run lint`.

## 4. In-process wiring

- [x] 4.1 Make `StorePrismaContainerModule` extend `PrismaContainerModule` with the factory options, make `StorePersistencePrismaAdapter` use `@injectPrismaClient`, remove the store identifier, and add `@inversifyjs/prisma`. Spec: the module builds the pg adapter with the database URL and the client with that adapter under the `@inversifyjs/prisma` identifier. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run` and `pnpm --filter @pimiento/backend-store-application run lint`.
- [x] 4.2 Bind `UserManagementInputPort` and `UserSelfServiceInputPort` in `UserContainerModule`, remove `UserManagementContainerModule` and `UserSelfServiceContainerModule` and their exports, and stop loading them in the auth gRPC container. Spec: both input ports bound as singletons. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users/adapter/inversify` and `pnpm --filter @pimiento/backend-auth-grcp exec vitest run`.
- [x] 4.3 Forbid `@pimiento/backend-*-application` by pattern in the HTTP service's lint, and drop the spec and fixture exemption. Verify with `pnpm --filter @pimiento/backend-http-service run lint`.

## 5. Documentation

- [x] 5.1 Update `AGENTS.md`, `docs/architecture/backend/hexagonal.md` (one Prisma application per process), `docs/architecture/backend/http.md` (gateway, auth clients, deadlines, auth reasons table, authentication and roles), `docs/architecture/backend/grpc.md` (shared enum, table filter), and the diagrams in `docs/architecture/index.md` and `docs/architecture/backend/index.md`. Verify by reading each against `design.md`.

## 6. Checks

- [x] 6.1 From the repository root, run `pnpm run lint`, `pnpm run test:uncommitted`, `pnpm run unused --no-config-hints`, and `pnpm exec openspec validate route-auth-http-through-grpc --strict`.
