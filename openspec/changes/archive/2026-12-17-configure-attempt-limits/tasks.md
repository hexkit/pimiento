# Tasks

## 1. Auth application

- [x] 1.1 Replace the limit table with `SelfServiceAttemptService.windowMsOf`, and delete `SelfServiceAttemptLimit`. Verify with the `SelfServiceAttemptService` spec, which covers the window of every action.
- [x] 1.2 Add the nine optional variables to the process environment schema as integers from 1 through 1000000, blank as unset, into `Environment.selfServiceAttemptLimits`. Add `selfServiceAttemptLimitVariableNames` and the `withSelfServiceAttemptLimits` fixtures. The schema spec covers every limit set, blank limits, `0`, and a non-integer. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/env`.
- [x] 1.3 Make `ConsumeSelfServiceAttemptCommandHandler` read the count from `EnvironmentService` and skip the attempt store when there is none. Its spec covers a configured and an unconfigured limit. Verify with `pnpm --filter @pimiento/backend-auth-application exec vitest run src/users`.

## 2. Auth gRPC service

- [x] 2.1 Log one warning per unset limit before listening. The `startAuthGrpcServer` spec covers every limit set and none set. Verify with `pnpm --filter @pimiento/backend-auth-grcp exec vitest run src/server`.
- [x] 2.2 Add the variables to the process environment list, `turbo.json` and both auth `.env.example` files, blank.

## 3. End-to-end suite

- [x] 3.1 Make `PIMIENTO_E2E_HTTP_FORWARDING_SECRET` optional, add `buildScenarioHttpApiForwarding`, and let `HttpApiDriver` send the forwarding headers only with a secret. The driver spec covers a driver with and without forwarding. Verify with `pnpm --filter @pimiento/backend-e2e exec vitest run`.

## 4. Documentation

- [x] 4.1 Document the variables in `docs/architecture/backend/http.md`, and the optional secret in the end-to-end `AGENTS.md`, `docs/index.md` and `docs/architecture.md`.
