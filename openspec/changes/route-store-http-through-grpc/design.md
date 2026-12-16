# Design

## Context

See `proposal.md` for why. The requirements are `specs/store/spec.md` and `specs/store-http-api/spec.md`.

`add-store` added the store application, its gRPC contract and service, and three HTTP operations that call `StoreManagementInputPort` in process. Its `StoreGrpcErrorFilter` throws typed `GrpcError`s with fixed details text. Nothing calls the store gRPC service yet.

`@inversifyjs/grpc-core` errors take a metadata argument, and `@inversifyjs/grpc-js` copies it into the trailers with `Metadata.set`, which accepts a `Buffer` for a key ending in `-bin`. A `@grpc/grpc-js` client puts the trailers of a failed call on `ServiceError.metadata`. No framework change is needed.

## Goals / Non-Goals

**Goals:**

- One failure model for every gRPC service, carried on the wire and declared in the contract.
- The HTTP store operations call the store gRPC service and keep every status and code `store-http-api` defines, except outages, which become 503.
- The HTTP service no longer loads the store application, its database, or its environment.

**Non-Goals:**

- Moving auth or mail out of the HTTP service, or adding auth gRPC services.
- Error reasons for the price, fulfillment, or auth gRPC services.
- TLS between the HTTP service and gRPC services, retries, or load balancing policies beyond what the target string gives.
- Closing gRPC channels on shutdown. The HTTP service has no shutdown hook today.

## Decisions

### The failure model is AIP-193

A failed RPC keeps its canonical status code and adds a `google.rpc.Status` in the `grpc-status-details-bin` trailer, encoded as protobuf. Its `details` hold a `google.rpc.ErrorInfo` (`reason`, `domain`) and, when the caller should wait, a `google.rpc.RetryInfo` (`retry_delay`). This is the standard rich error model of gRPC, so `grpcurl`, Envoy, and clients in other languages read it without Pimiento code.

Alternatives considered:

- A custom metadata key such as `pimiento-error-reason`. Simpler, but no tool understands it, and a retry delay would need a second key.
- Mapping by status code plus details text. The text is free-form and the gateway would parse prose.

### Reasons live in the proto

```proto
enum StoreErrorReason {
  STORE_ERROR_REASON_UNSPECIFIED = 0;
  INVALID_STORE = 1;               // INVALID_ARGUMENT
  STORE_NOT_FOUND = 2;             // NOT_FOUND
  STORE_NAME_ALREADY_USED = 3;     // ALREADY_EXISTS
  STORE_DATABASE_UNAVAILABLE = 4;  // UNAVAILABLE
}
```

No message uses the enum. It is there so the reasons are versioned and generated with the RPCs. `generate:proto` adds `stringEnums=true`, so `StoreErrorReason.STORE_NOT_FOUND` is the string `STORE_NOT_FOUND`, which is what `ErrorInfo.reason` carries. The enum is the only one in the file, so the option changes nothing else.

The domain is the proto package. The contract exports it as `storeErrorDomain`, an alias of the generated `protobufPackage`, so it cannot drift from the proto.

### `@pimiento/backend-grpc` holds the shared code

`packages/backend/libraries/grpc`, copied from the store contract package for its proto build. `proto/google/rpc/status.proto` and `error_details.proto` declare only `Status`, `ErrorInfo`, and `RetryInfo`, with the field numbers of the googleapis originals, so they are wire-compatible without vendoring all of googleapis. `grpc-tools` ships `any.proto` and `duration.proto`.

| Export | Does |
| --- | --- |
| `buildGrpcErrorMetadata(code, message, details)` | Returns `{ 'grpc-status-details-bin': Buffer }` for a `GrpcError`. |
| `readGrpcErrorDetails(metadata)` | Returns `{ domain, reason, retryAfterSeconds }`, or `undefined` when the trailer is missing, is not a buffer, or its `Status` or `ErrorInfo` does not decode. A `RetryInfo` that does not decode or has no delay leaves `retryAfterSeconds` undefined. A fraction of a second rounds up. |
| `isGrpcServiceError(error)` | An `Error` with a numeric `code` and a `Metadata` `metadata`. |
| `callGrpcUnary(method, request, timeoutMilliseconds)` | Calls a bound generated client method with empty metadata and `deadline: Date.now() + timeout`, and resolves or rejects with its callback. |

`callGrpcUnary` takes the method's last overload, `(request, metadata, options, callback)`, which TypeScript infers from a generated client method. The caller binds it to its client.

### The store service attaches the reason

`StoreGrpcErrorFilter` keeps its status codes and details text, and builds each expected failure as `new GrpcError(code, details, undefined, buildGrpcErrorMetadata(code, details, { domain: storeErrorDomain, reason }))`. Any other error stays `InternalGrpcError('internal error')` with no metadata, and its cause is logged.

`StoreGrpcService.get` calls `StoreManagementInputPort.findById`, which already throws `StoreNotFoundError` for an unknown or malformed identifier. `Find` stays as it is, so other callers keep its no-failure semantics.

### The HTTP service calls the client

- `HttpEnvironment` gains `storeGrpcAddress` from the required `PIMIENTO_HTTP_STORE_GRPC_ADDRESS`, a non-empty gRPC target. It is a gateway setting, so it is an `HTTP_` variable rather than a reuse of `PIMIENTO_STORE_GRPC_HOST`, which is the store service's listen address and is `0.0.0.0` there.
- `StoreHttpContainerModule` binds `StoreServiceClient` with `toResolvedValue` from `HttpEnvironmentService`, in singleton scope, with `credentials.createInsecure()`. The client connects on its first call.
- `StoreHttpController` injects `AccessTokenInputPort` and `StoreServiceClient`. Each method authenticates first, then calls `create`, `get`, or `update` with `callGrpcUnary` and a 5 second deadline, and returns `buildHttpStore(response)`. `buildHttpStore` throws a plain `Error` when the reply has no store, which the filter answers as a logged 500.
- `buildHttpContainer` no longer loads the store env, Prisma, or feature modules, and `startHttpServer` no longer validates the store environment. `oxlint.config.ts` forbids importing `@pimiento/backend-store-application`.

### The problem filter maps by domain and reason

`ProblemHttpErrorFilter` first checks `isGrpcServiceError`. It reads the details and looks the reason up in `problemCodeByReasonByGrpcErrorDomain`, a map from domain to a reason table. The store table is `Record<Exclude<StoreErrorReason, UNSPECIFIED | UNRECOGNIZED>, ProblemCode>`, so a new reason in the contract fails the build until it is mapped. The lookup uses `Object.hasOwn`, so a reason such as `constructor` maps to nothing.

| Failure | Answer | Logged |
| --- | --- | --- |
| Known domain and reason | its code, plus `Retry-After` from `RetryInfo` | no |
| No known reason, status `UNAVAILABLE` or `DEADLINE_EXCEEDED` | 503 `service-unavailable` | yes |
| No known reason, any other status | 500 `internal-error` | yes |

The store application error classes leave the filter's class table. `STORE_DATABASE_UNAVAILABLE` maps to `service-unavailable`: the store database is now a dependency the gateway cannot fix, like Redis for access tokens, and the request can be retried.

### OpenAPI

The three store operations already declare 503. They now use `storeServiceUnavailableResponseObject`, whose description names the access token store, the store service, its database, and the 5 second deadline. No schema or problem code changes.

## Risks / Trade-offs

- [A deadline can expire after the store service committed] → A create that answers 503 may have stored the store, and its retry then answers 409 `store-name-already-used`. The spec states it. An idempotency key is a later change.
- [Every store operation makes two calls: the token check in process, then the store RPC] → One extra hop on the private network. The deadline bounds it.
- [The `google.rpc` protos are a hand-copied subset] → Their field numbers match the originals, and specs round-trip them through the generated code. A live call against the store service decoded `NOT_FOUND` with `STORE_NOT_FOUND` and `INVALID_ARGUMENT` with `INVALID_STORE`.
- [The HTTP service needs the store gRPC service running] → `start:dev` cannot depend on another persistent task in Turbo. `docs/architecture/backend/http.md` tells developers to run the root `start:dev`.
- [Insecure channel credentials] → gRPC services are reachable only on the private network, as the trust boundary already requires.

## Migration Plan

Deploy the store gRPC service with the new error filter first: old callers ignore the extra trailer. Then set `PIMIENTO_HTTP_STORE_GRPC_ADDRESS` on the HTTP service and deploy it. Its `PIMIENTO_STORE_*` variables can be removed afterwards. Rollback is redeploying the previous HTTP service with its `PIMIENTO_STORE_*` variables. The store database is unchanged.
