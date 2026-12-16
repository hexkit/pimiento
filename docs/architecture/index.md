# Architecture

Pimiento has two kinds of code, with an architecture each:

- [Backend architecture](./backend/index.md): application packages built with [CQRS](./backend/cqrs.md) inside a [hexagonal](./backend/hexagonal.md) layout, shared libraries, and the [gRPC](./backend/grpc.md) services and the one public [HTTP](./backend/http.md) service that drive them. Applications never call each other in process: services call services. Backend packages live under `packages/backend`.
- [Frontend architecture](./frontend/index.md): the Next.js storefront, its [sessions](./frontend/sessions.md), and its [tooling](./frontend/tooling.md). Frontend packages live under `packages/frontend`.

Both follow one shared rule: [every service runs as many instances](./instances.md). That covers the backend services and the storefront server alike.

```mermaid
flowchart LR
  browser[Browser]
  web[Storefront web server]
  http[HTTP service]
  grpc[gRPC services]
  redis[(Redis)]
  apps[Application packages]
  libraries[Libraries]

  browser -- pages, Server Actions --> web
  browser -- public API calls --> http
  web -- sign-in --> http
  web -- sessions --> redis
  http -- gRPC clients --> grpc
  grpc -- gRPC clients --> grpc
  grpc --> apps
  apps --> libraries
```
