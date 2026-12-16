# Tasks

## 1. gRPC error library

- [x] 1.1 Add `packages/backend/libraries/grpc` as `@pimiento/backend-grpc`, copying the package files of `@pimiento/backend-store-store-grpc`. `generate:proto` compiles `proto/google/rpc/status.proto` and `proto/google/rpc/error_details.proto`, the subsets `design.md` describes. Add its `knip.ts` entry ignoring `ts-proto` and `@bufbuild/protobuf`, which only the gitignored generated code imports. Verify with `pnpm install` and `pnpm --filter @pimiento/backend-grpc run build`.
- [x] 1.2 Add `buildGrpcErrorMetadata`, `readGrpcErrorDetails`, `isGrpcServiceError`, and `callGrpcUnary`, and export them with `GrpcErrorDetails` and `GrpcUnaryMethod`. Colocate specs. `buildGrpcErrorMetadata`: details with and without a retry delay, decoded back with the generated messages. `readGrpcErrorDetails`: no trailer, a trailer that is not a buffer, a malformed `Status`, no `ErrorInfo`, a malformed `ErrorInfo`, and an `ErrorInfo` alone, with a whole retry delay, with a fractional one, with a `RetryInfo` without a delay, and with a malformed `RetryInfo`. `isGrpcServiceError`: each condition failing once. `callGrpcUnary`: the deadline under fake timers, a response, and a failure. Verify with `pnpm --filter @pimiento/backend-grpc exec vitest run`.

## 2. Store contract

- [x] 2.1 Add `Get`, `GetStoreRequest`, `GetStoreResponse`, and `StoreErrorReason` to `store.proto`, with the comments naming each reason's status. Add `stringEnums=true` to `generate:proto`. Export the new types and `protobufPackage as storeErrorDomain`. Extend `src/index.spec.ts` with the `Get` path, the domain, and each reason's string. Verify with `pnpm --filter @pimiento/backend-store-store-grpc run build` and `pnpm --filter @pimiento/backend-store-store-grpc exec vitest run`.

## 3. Store gRPC service

- [x] 3.1 Make `StoreGrpcErrorFilter` throw a `GrpcError` with `buildGrpcErrorMetadata` for each expected failure, and keep `INTERNAL` without metadata. Update its spec to assert the code, the details, and the metadata of each row, and no metadata on `INTERNAL`. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run src/stores/adapter/grpc/filters`.
- [x] 3.2 Add the `get` RPC calling `findById`, with a spec for the store and for a propagated rejection. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run src/stores`. Then start the service on a free port and, with `StoreServiceClient`, `callGrpcUnary`, and `readGrpcErrorDetails`, send `Get` with `not-a-uuid` and `Create` with an empty name. Confirm `NOT_FOUND` with `STORE_NOT_FOUND` and `INVALID_ARGUMENT` with `INVALID_STORE`, both in the domain `store.store.v1`. Neither path needs the database.

## 4. HTTP service

- [x] 4.1 Add `storeGrpcAddress` from the required `PIMIENTO_HTTP_STORE_GRPC_ADDRESS` to the HTTP environment, its fixtures, and its specs, and to `.env.example`, `turbo.json`, and `buildHttpContainer`'s process environment names. Remove the `PIMIENTO_STORE_*` names. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/env`.
- [x] 4.2 Bind `StoreServiceClient` in `StoreHttpContainerModule` as `design.md` describes, with a spec that mocks the client constructor and the credentials and resolves both bindings twice. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/stores/adapter/inversify`.
- [x] 4.3 Make `StoreHttpController` call the client through `callGrpcUnary` with a 5 second deadline, and `buildHttpStore` read the reply's store, throwing when it is missing. Use `storeServiceUnavailableResponseObject` for the 503 of each store operation. Colocate specs: for each method, the call with its request and deadline, an authentication rejection that leaves the client uncalled, and a gRPC failure that propagates. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/stores`.
- [x] 4.4 Add `problemCodeByReasonByGrpcErrorDomain`, `findGrpcProblemCode`, and `GrpcServiceErrorFixtures`, and the gRPC branch of `ProblemHttpErrorFilter`. Remove the store application errors from the filter. Specs: each store reason, an unknown reason, a prototype key, and an unknown domain for `findGrpcProblemCode`; each reasoned failure, a retry delay, no retry delay, and each unreasoned status for the filter. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/problems`.
- [x] 4.5 Stop loading the store modules in `buildHttpContainer` and validating the store environment in `startHttpServer`, and update both specs. Replace `@pimiento/backend-store-application` with `@grpc/grpc-js`, `@pimiento/backend-grpc`, and `@pimiento/backend-store-store-grpc` in `package.json`, and forbid importing the store application in `oxlint.config.ts`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run` and `pnpm --filter @pimiento/backend-http-service run lint`.

## 5. Documentation

- [x] 5.1 Describe the failure model in `docs/architecture/backend/grpc.md`, the gateway, its gRPC calls, and its failure mapping in `docs/architecture/backend/http.md`, and update `AGENTS.md`, the diagrams in `docs/architecture/index.md` and `docs/architecture/backend/index.md`, `docs/architecture/backend/hexagonal.md`, and `docs/architecture/instances.md`. Verify by reading each against `design.md`.

## 6. Checks

- [x] 6.1 From the repository root, run `pnpm run lint`, `pnpm run test:uncommitted`, and `pnpm run unused --no-config-hints`, and `pnpm exec openspec validate route-store-http-through-grpc --strict`.
