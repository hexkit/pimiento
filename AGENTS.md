# Agents

Pimiento is a pnpm and Turborepo monorepo with backend packages under `packages/backend` and frontend packages under `packages/frontend`. The fulfillment application at `packages/backend/apps/fulfillment/application` is the reference for new backend behavior. The fulfillment gRPC service at `packages/backend/services/fulfillment-grcp` is the reference for a driving service. The HTTP service `@pimiento/backend-http-service` at `packages/backend/services/http` is the one public HTTP API. The storefront `@pimiento/frontend-web` at `packages/frontend/apps/web` is the reference for frontend work. Local databases live in `packages/backend/tools`.

Read these before changing code:

- [Setup](docs/setup.md)
- [Architecture](docs/architecture/index.md)
- [Running many instances](docs/architecture/instances.md)
- [Unit testing](docs/testing/unit-testing.md)
- [Fixtures](docs/testing/fixtures.md)

Backend work:

- [Backend architecture](docs/architecture/backend/index.md)
- [CQRS](docs/architecture/backend/cqrs.md)
- [Hexagonal architecture](docs/architecture/backend/hexagonal.md)
- [gRPC](docs/architecture/backend/grpc.md)
- [HTTP](docs/architecture/backend/http.md)

Frontend work:

- [Frontend architecture](docs/architecture/frontend/index.md)
- [Sessions](docs/architecture/frontend/sessions.md)
- [Frontend tooling](docs/architecture/frontend/tooling.md)
- [Component testing](docs/testing/component-testing.md)

## Application shape

Backend features are split into `domain`, `application`, and `adapter`. Handlers depend on ports. Adapters implement ports. The fulfillment service zones are the working example: `CreateManyServiceZoneCommand`, `ServiceZoneFindQuery`, their handlers, `ServiceZoneManagementInputPort`, `ServiceZonePersistenceOutputPort`, and `ServiceZonePersistencePrismaAdapter`.

Persistence is an output port: the application calls outward. The gRPC service drives those use cases through an input port. The input port sends commands and queries. An input port the application fulfills is that class. Name every port for its direction (`OutputPort` or `InputPort`).

One application calls another in the same process by sending, from an input port, a command or query the other package exports. The sending package depends on the other one, never the reverse. A handler never sends on a bus. [CQRS](docs/architecture/backend/cqrs.md#calling-another-application) describes the rule.

## Services

A driving service uses the application package: domain types, application models, and container modules. Adapters and handlers stay inside the application. The service calls input ports. It does not use the command bus, the query bus, or an event bus, and it does not reimplement the use cases.

The service zone protobuf contract is `@pimiento/backend-fulfillment-service-zone-grpc`, the currency protobuf contract is `@pimiento/backend-price-currency-grpc`, and the store protobuf contract is `@pimiento/backend-store-store-grpc`. The HTTP API contract is `@pimiento/backend-http`, one schema-first OpenAPI document for the whole HTTP service. Each driving service imports the generated types from its contract package. Generate the contract there. Do not generate it inside the service.

gRPC services are internal. They do not authenticate or authorize their callers. The calling process does that, as the trust boundary in [gRPC](docs/architecture/backend/grpc.md) describes.

There is exactly one HTTP service, `@pimiento/backend-http-service`. Many gRPC services and many application packages are fine, but a new HTTP API is a new feature of that service, never a new HTTP service. It loads the container modules of each application it exposes and of every application those send commands or queries to.

The HTTP service is public. It owns the checks the gRPC trust boundary gives the caller. Sign-in issues an opaque access token, and an operation that needs a caller reads it from `Authorization: Bearer` with `@BearerToken()` and checks it through `AccessTokenInputPort`, which also checks roles. It never takes a role from a request and never exposes an operation that grants one: admin users are created only through the internal auth gRPC service.

Every service runs as several instances behind an autoscaling group, and any request can reach any instance. State that a rule depends on, such as attempt counts, rate limits, used nonces, locks, and sessions, lives in PostgreSQL or Redis and never in process memory, not even as a fallback. When that store is unavailable, refuse the operation instead of counting or checking per instance. [Running many instances](docs/architecture/instances.md) describes what process memory may hold.

Configuration comes from the environment. Do not hardcode infrastructure addresses.

`start` runs a service. `start:dev` also starts that service's dev dependencies. Those dependencies live in `packages/backend/tools`.

## Frontend

The storefront is a Next.js App Router application styled with Tailwind CSS. It owns no business rule: it calls the HTTP service and imports the contract types from `@pimiento/backend-http`.

Operations that need no session (sign-up, email verification, password reset) call the HTTP API from the browser, so the attempt limits count the shopper's address. Operations that create, read or end a session (sign-in, sign-out, the account page) run on the storefront server through Server Actions and server components. Sessions hold the access token, live in Redis, and fail closed, like any other shared state. Sign-in names the shopper's address to the HTTP service with the forwarding secret, as [sessions](docs/architecture/frontend/sessions.md#shopper-address) describes.

Source is split into `src/app` (routes only) and feature folders with `models`, `calculations`, `data`, `api`, `server`, `actions`, `components`, and `fixtures`. Every module in `server/` imports `server-only`.

## Rules

- Never keep shared state in process memory. Every service runs as many instances. Counts, limits, nonces, locks, and sessions go to PostgreSQL or Redis and fail closed when it is down.
- Follow [unit testing](docs/testing/unit-testing.md) for every new module. Colocate `*.spec.ts` (or `*.spec.tsx` for a component) with the source. Cover each input and each code path with the nested `describe` structure in that doc.
- Shared test data goes in fixture classes, as described in [fixtures](docs/testing/fixtures.md).
- Domain models are interfaces and type aliases. When a new concept is close to an existing model, add new interfaces and aliases. Leave the existing model unchanged.
- Commands and queries dispatched on the buses are classes decorated with `@Command` or `@Query` from `@inversifyjs/framework-cqrs`. Payload pieces that are not dispatched on their own stay interfaces or aliases.
- A handler calls a port. It does not import Prisma or another infrastructure client, and it does not send on a bus.
- Only an input port sends another application's commands and queries, and only those that package exports. Application package dependencies stay acyclic. A service that loads the sender loads the receiver's container modules.
- A Prisma adapter implements the port and receives the client through `@injectPrismaClient`. `@injectPrismaClient` reads one global identifier, so an application that a process loads next to another Prisma application binds its client under its own identifier (the store binds `Symbol.for('store.PrismaClient')`) and its adapter injects that, as [hexagonal architecture](docs/architecture/backend/hexagonal.md) describes.
- Bind handlers with `.toSelf().inSingletonScope()`. Bind a port identifier to the adapter in the feature `ContainerModule`.
- In-process commands use `SyncTransportDeclaration`. Add another transport only when the task asks for it.
- A package `index.ts` exports domain types, application commands and queries, and container modules. Adapters and handlers stay internal.
- Backend packages import local ESM modules with a `.js` extension. Frontend packages import them with their source extension (`.ts`, `.tsx`), as [frontend tooling](docs/architecture/frontend/tooling.md) explains.
- `src/generated/**` is generated. Change the source, then let `pnpm run build` regenerate it. Gitignore it, and ignore it in lint and format.
- Copy `.gitignore` and `.npmignore` from an existing package when adding one.
- A gRPC service uses `@inversifyjs/grpc-core` and `@inversifyjs/grpc-js`.
- The HTTP service uses `@inversifyjs/http-core`, `@inversifyjs/http-hono`, `@inversifyjs/http-open-api`, and `@inversifyjs/open-api-validation`.
- Backend environment variables are validated with a zod schema in the package's `env` feature and parsed with `parseEnvironment` from `@pimiento/backend-env`, as the [backend architecture](docs/architecture/backend/index.md#environment) describes. Never read an unvalidated variable.
- Frontend configuration is read at request time with `readWebEnvironment()`. Never use `NEXT_PUBLIC_*` variables.
- A frontend client component never imports a `server/` module. Secrets, Redis, and internal URLs stay on the server.

## Checks

From the repository root:

```bash
pnpm run lint
pnpm run test:uncommitted
```

Turbo runs `build` before `lint` and `test:uncommitted`. `build` regenerates generated code and typechecks.
