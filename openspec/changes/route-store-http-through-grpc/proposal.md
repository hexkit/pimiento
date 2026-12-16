# Proposal

## Why

The HTTP service loads the applications it exposes in process, so it holds their databases and buses and is a monolith. It should be an API gateway: authenticate and authorize the caller, then call the internal gRPC service through the client its contract package already ships. Stores are the first concept to move, because the store gRPC service already exists and needs no auth change.

A gateway is only as precise as the failures it receives. A gRPC status code cannot tell one failure from another: three different failures can all be `INVALID_ARGUMENT`, and the store service answers with free text the gateway must not parse. For the HTTP API to keep its documented codes (`invalid-store`, `store-not-found`, `store-name-already-used`) over gRPC, every gRPC failure must name itself in a machine-readable form that is part of the contract.

## What Changes

- Add `@pimiento/backend-grpc` at `packages/backend/libraries/grpc`, a library both servers and callers use. It holds the wire-compatible `google.rpc.Status`, `ErrorInfo`, and `RetryInfo` messages, a builder for the `grpc-status-details-bin` trailer, a reader for it, a check that an error is a failed gRPC call, and a promise wrapper for unary calls with a deadline.
- The store contract `@pimiento/backend-store-store-grpc` declares a `StoreErrorReason` enum (`INVALID_STORE`, `STORE_NOT_FOUND`, `STORE_NAME_ALREADY_USED`, `STORE_DATABASE_UNAVAILABLE`), exports the domain `store.store.v1`, and gains a `Get` RPC that returns one store or `NOT_FOUND`.
- The store gRPC service sends an `ErrorInfo` with that domain and reason on every expected failure, with the status codes it sends today. `INTERNAL` carries no details.
- The HTTP service calls the store gRPC service for `POST /v1/stores`, `GET /v1/stores/{storeId}`, and `PATCH /v1/stores/{storeId}`, and no longer loads the store application. It maps each failure by its domain and reason. A store service or store database outage, or no answer within 5 seconds, is now 503 `service-unavailable` instead of 500 `internal-error`.
- The HTTP service reads the store service address from `PIMIENTO_HTTP_STORE_GRPC_ADDRESS` and no longer reads `PIMIENTO_STORE_*`.
- Auth and mail stay in process. Moving them needs new auth gRPC services for self-service and access tokens, which is a later change.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `store`: the gRPC failures carry a reason and a domain, and a `Get` RPC finds one store.
- `store-http-api`: the store operations call the store gRPC service, and its outages are 503.

## Impact

- Depends on `add-store` and `add-access-tokens`. Archive both first: this change modifies requirements that `add-store` adds.
- New package `@pimiento/backend-grpc`, and its `knip.ts` entry.
- `@pimiento/backend-store-store-grpc`: `StoreErrorReason`, `storeErrorDomain`, `GetStoreRequest`, `GetStoreResponse`, and `stringEnums=true` in `generate:proto`.
- `@pimiento/backend-store-grcp`: the `get` RPC, and the error filter sends `ErrorInfo`. Depends on `@pimiento/backend-grpc`.
- `@pimiento/backend-http-service`: the store controller and its container module use `StoreServiceClient`. The problem filter maps gRPC failures. The store operations document their 503 with a store-specific description. The package drops `@pimiento/backend-store-application` and the `PIMIENTO_STORE_*` variables, and lint forbids importing the store application.
- `@pimiento/backend-http`: no schema change. Every code the store operations answer already exists.
- Deploy: the store gRPC service must be reachable from the HTTP service at `PIMIENTO_HTTP_STORE_GRPC_ADDRESS` before the HTTP service is deployed.
- Docs: `AGENTS.md`, `docs/architecture/index.md`, and `docs/architecture/backend/{index,grpc,http,hexagonal}.md`, `docs/architecture/instances.md`.
