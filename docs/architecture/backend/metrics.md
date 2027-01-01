# Metrics

Every service serves its metrics to Prometheus, and Prometheus pulls them: it scrapes each instance on that instance's metrics port. No service pushes metrics anywhere.

## The metrics library

`@pimiento/backend-metrics` holds what every service needs to serve metrics:

- `EnvContainerModule` and `EnvironmentService` read `PIMIENTO_METRICS_HOST` and `PIMIENTO_METRICS_PORT`, the address of the metrics server.
- `MetricsPrometheusContainerModule` binds `meterProviderIdentifier` to an OpenTelemetry `MeterProvider`, named by the `serviceName` the service gives the module. Its only reader is the `PrometheusExporter` the module also binds.
- `PrometheusExporter.startServer()` opens the metrics server. It answers `GET /metrics` with the Prometheus text format.

The metrics server is a server of its own, apart from the gRPC port and the public HTTP port, so the public API never exposes metrics.

A service loads both container modules, lists the `PIMIENTO_METRICS_*` variables in its process environment list, its `turbo.json` `start` and `start:dev` environments, and its `.env.example`, reads the metrics `EnvironmentService` at start-up, and starts the metrics server before its own server. A metrics port in use stops the service at start-up.

Only services load the library. An application records no metrics of its own.

## gRPC services

`buildServerCallDurationInterceptor` from `@pimiento/backend-grpc` builds a grpc-js server interceptor from the meter provider. The service passes it to `InversifyGrpcJsAdapter` in `serverOptions.interceptors`. It records the OpenTelemetry `rpc.server.call.duration` histogram, in seconds, with these attributes:

- `rpc.system.name`: `grpc`.
- `rpc.method`: the full method name, such as `pimiento.store.v1.StoreService/FindStore`.
- `rpc.status_code`: the status name, such as `OK` or `NOT_FOUND`. A call the client cancels is `CANCELLED`, and a call whose deadline expires is `DEADLINE_EXCEEDED`: grpc-js sends that status itself, past the interceptors, so the interceptor reads the deadline when the call is cancelled.
- `error.type`: the status name, only for the statuses OpenTelemetry counts as server errors: `UNKNOWN`, `DEADLINE_EXCEEDED`, `UNIMPLEMENTED`, `INTERNAL`, `UNAVAILABLE`, and `DATA_LOSS`. A successful call, and an expected failure such as `NOT_FOUND`, has no `error.type`.

Prometheus reads it as `rpc_server_call_duration`.

`@opentelemetry/instrumentation-grpc` is not used: it records spans and no metrics, and it patches `@grpc/grpc-js`, which needs a loader hook that runs before the module loads.

## HTTP service

`buildHttpHonoApp` registers `httpInstrumentationMiddleware` from `@hono/otel` before every other middleware, with tracing off and the meter provider. It records `http.server.request.duration`, in seconds, by method, route pattern, and status code, and `http.server.active_requests` by method. The route is the pattern, such as `/v1/stores/:storeId`, never the request path, and an unmatched path is `/*`, so requests to random paths add no series.

## Local Prometheus

`pnpm start:dev` starts Prometheus after the other dev dependencies and the migrations, at http://localhost:9090. Its configuration is `packages/backend/tools/docker/prometheus/prometheus.yml`, with one job per service:

| Job                | Metrics port |
| ------------------ | ------------ |
| `http`             | 9464         |
| `fulfillment-grpc` | 9465         |
| `price-grpc`       | 9466         |
| `auth-grpc`        | 9467         |
| `store-grpc`       | 9468         |
| `store-amqp`       | 9469         |
| `fulfillment-amqp` | 9470         |
| `price-amqp`       | 9471         |
| `product-grpc`     | 9472         |
| `product-amqp`     | 9473         |
| `tax-grpc`         | 9474         |
| `tax-amqp`         | 9475         |
| `cart-grpc`        | 9476         |
| `cart-amqp`        | 9477         |

Prometheus runs in Docker and reaches the services at `host.docker.internal`, so each `.env.example` sets `PIMIENTO_METRICS_HOST=0.0.0.0`. Each service's `.env` holds its own port.

## Many instances

Each instance keeps its own counts and histograms in memory, and Prometheus scrapes every instance. Queries add the instances up, for example `sum by (rpc_method) (rate(rpc_server_call_duration_count[5m]))`. That is memory [running many instances](../instances.md#what-process-memory-may-hold) allows: no rule reads a metric, and losing one only loses a sample.

In production, Prometheus finds the instances with the service discovery of the platform, not with a static list of targets.
