# Agents

Pimiento is a pnpm and Turborepo monorepo with backend packages under `packages/backend` and frontend packages under `packages/frontend`. Backend packages are applications (`packages/backend/apps`), libraries (`packages/backend/libraries`), and services (`packages/backend/services`). The fulfillment application at `packages/backend/apps/fulfillment/application` is the reference for new backend behavior. The fulfillment gRPC service at `packages/backend/services/fulfillment-grcp` is the reference for a driving service. The HTTP service `@pimiento/backend-http-service` at `packages/backend/services/http` is the one public HTTP API, an API gateway in front of the gRPC services. The storefront `@pimiento/frontend-web` at `packages/frontend/apps/web` is the reference for frontend work. Backend tools live in `packages/backend/tools`: the local databases and dev dependencies in `packages/backend/tools/docker`, the end-to-end suite `@pimiento/backend-e2e` in `packages/backend/tools/e2e`, and the development data seeder `@pimiento/backend-seed` in `packages/backend/tools/seed`.

Read these before changing code:

- [Setup](docs/setup.md)
- [Architecture](docs/architecture/index.md)
- [Running many instances](docs/architecture/instances.md)
- [Unit testing](docs/testing/unit-testing.md)
- [Integration testing](docs/testing/integration-testing.md)
- [Fixtures](docs/testing/fixtures.md)
- [End-to-end tests](packages/backend/tools/e2e/docs/index.md)
- [Seeder](packages/backend/tools/seed/docs/index.md)

Backend work:

- [Backend architecture](docs/architecture/backend/index.md)
- [CQRS](docs/architecture/backend/cqrs.md)
- [Hexagonal architecture](docs/architecture/backend/hexagonal.md)
- [gRPC](docs/architecture/backend/grpc.md)
- [HTTP](docs/architecture/backend/http.md)
- [Metrics](docs/architecture/backend/metrics.md)
- [Entity references](docs/architecture/backend/entity-references.md)
- [Product search](docs/architecture/backend/product-search.md)

Frontend work:

- [Frontend architecture](docs/architecture/frontend/index.md)
- [Sessions](docs/architecture/frontend/sessions.md)
- [Frontend tooling](docs/architecture/frontend/tooling.md)
- [Component testing](docs/testing/component-testing.md)

## Application shape

Backend features are split into `domain`, `application`, and `adapter`. Handlers depend on ports. Adapters implement ports. The fulfillment service zones are the working example: `CreateManyServiceZoneCommand`, `ServiceZoneFindQuery`, their handlers, `ServiceZoneManagementInputPort`, `ServiceZonePersistenceOutputPort`, and `ServiceZonePersistencePrismaAdapter`.

Persistence is an output port: the application calls outward. The gRPC service drives those use cases through an input port. The input port sends commands and queries. An input port the application fulfills is that class. Name every port for its direction (`OutputPort` or `InputPort`).

A persistence output port has exactly two find methods, `findMany(query)` and `findOne(query)`, and both take the one find query of the entity, `<Entity>FindQuery`. The conditions live in its `filters` property (`<Entity>FindFilters`); pagination and sorting sit beside `filters`, never inside it. The adapter turns the filters into its own criteria with a builder. [Persistence ports](docs/architecture/backend/hexagonal.md#persistence-ports) describes the rule. Input ports and gRPC services read the same way: each entity has `findMany` and `findOne`, `FindMany` and `FindOne` in its protobuf service, over one find query, as [gRPC reads](docs/architecture/backend/grpc.md#reads) describes.

Applications never call each other in process, and no application package depends on another. Services call services: the HTTP service calls gRPC services, and a gRPC service may call another gRPC service through an output port of the application it drives, implemented with the other service's contract client. Shared code with no use case of its own, such as mail delivery in `@pimiento/backend-mail` or the broker connection in `@pimiento/backend-amqp`, is a library. An application reaches a library with infrastructure through an output port, and the service loads the library's container modules. [Applications, libraries, and services](docs/architecture/backend/index.md#applications-libraries-and-services) describes the rules.

## Services

A driving service uses the application package: domain types, application models, and container modules. Adapters and handlers stay inside the application. The service calls input ports. It does not use the command bus, the query bus, or an event bus, and it does not reimplement the use cases.

The fulfillment protobuf contract, with its stock location, fulfillment set, service zone, geo zone, shipping profile, and shipping option services, is `@pimiento/backend-fulfillment-grpc`, the price protobuf contract, with its currency, price, price set, price region, and price region country services, is `@pimiento/backend-price-currency-grpc`, the product protobuf contract, with its product, product variant, product option, product category, product tag, product type, indexed product, published product, and published product variant services, is `@pimiento/backend-product-grpc`, the cart protobuf contract, with its cart and cart shipping option services, is `@pimiento/backend-cart-grpc`, the tax protobuf contract, with its tax calculation, tax class, tax zone, tax requirement, tax, and tax rule services, is `@pimiento/backend-tax-grpc`, the store protobuf contract, with its store and store manager services, is `@pimiento/backend-store-store-grpc`, and the auth user protobuf contract, with its user, access token, and self-service services, is `@pimiento/backend-auth-user-grpc`. The HTTP API contract is `@pimiento/backend-http`, one schema-first OpenAPI document for the whole HTTP service. Each driving service imports the generated types from its contract package. Generate the contract there. Do not generate it inside the service. A contract package also exports the client other services call it with, and the error reasons of its service. One gRPC service has exactly one contract package: a new protobuf service of an existing gRPC service goes in that service's contract package and proto package, shares its one reason enum, and is caught by its one error filter. Never add a contract package per entity or per protobuf service, as [gRPC](docs/architecture/backend/grpc.md#contract-packages) describes.

A gRPC service answers every expected failure with a canonical status code plus a `google.rpc.ErrorInfo` (a `reason` and a `domain`) in the `grpc-status-details-bin` trailer, and a `google.rpc.RetryInfo` when the caller should wait. The reasons are a proto enum in the contract, and the domain is the proto package. `@pimiento/backend-grpc` builds and reads those details. An unexpected failure is `INTERNAL` without details, and its cause is logged, never sent. [gRPC](docs/architecture/backend/grpc.md#failures) describes the model.

gRPC services are internal. They do not authenticate or authorize their callers. The calling process does that, as the trust boundary in [gRPC](docs/architecture/backend/grpc.md) describes.

An application that consumes another application's events has an AMQP listener service beside its gRPC service, such as `@pimiento/backend-store-amqp` at `packages/backend/services/store-amqp`, `@pimiento/backend-fulfillment-amqp` at `packages/backend/services/fulfillment-amqp`, `@pimiento/backend-price-amqp` at `packages/backend/services/price-amqp`, `@pimiento/backend-product-amqp` at `packages/backend/services/product-amqp`, `@pimiento/backend-tax-amqp` at `packages/backend/services/tax-amqp`, or `@pimiento/backend-cart-amqp` at `packages/backend/services/cart-amqp`. It is a driving service: it loads the application's container modules and `AmqpContainerModule` with listeners enabled and `handlerErrorOutcome: 'release'`, and its `@EventHandler` classes deserialize with the publisher's events contract package and call an input port. An application that points at an entity another application owns, such as a store manager pointing at a user, keeps an [entity reference](docs/architecture/backend/entity-references.md): a table of the owner's identifiers with tombstones, kept in step by the listener and resolved through the owner's gRPC service before a write. An entity that only one application creates, changes, and deletes, such as the price set of a shipping option or of a product variant, needs no reference: that application calls the owner's gRPC service itself, as [owned entities](docs/architecture/backend/entity-references.md#entities-only-you-write) describes. A row that must stay and say that what it points at is gone, such as the item of a cart whose product variant was deleted, has no reference either: it keeps a plain identifier and asks the owner every time, as [rows that must notice a deletion](docs/architecture/backend/entity-references.md#rows-that-must-notice-a-deletion) describes.

The cart application calculates no tax. It sends an open cart without issues to `Calculate` of `TaxCalculationServiceClient`, through `TaxCalculationOutputPort`, and the total of a cart is the one of that answer, never the sum of its subtotals. A completed cart keeps its tax lines, and nothing calculates them again. Whether prices include taxes belongs to the price region.

There is exactly one HTTP service, `@pimiento/backend-http-service`. Many gRPC services and many application packages are fine, but a new HTTP API is a new feature of that service, never a new HTTP service.

The HTTP service is an API gateway. It reaches an application through that application's gRPC service, with the client from the contract package, never by loading the application's container modules. It calls every RPC with `callGrpcUnary` and a deadline, and maps each gRPC failure to a problem code by its `ErrorInfo` domain and reason, in a table typed against the contract's reason enum. A failure without a known reason is 503 `service-unavailable` when the status is `UNAVAILABLE` or `DEADLINE_EXCEEDED`, and 500 `internal-error` otherwise. Users and access tokens go through the auth gRPC service, stores through the store gRPC service, currencies through the price gRPC service, products through the product gRPC service, carts through the cart gRPC service, and tax classes, tax zones, taxes, tax rules, and tax requirements through the tax gRPC service; the HTTP service loads no application package.

The HTTP service is public. It owns the checks the gRPC trust boundary gives the caller. Sign-in issues an opaque access token, sent back in `authorization: Bearer`. An operation that needs a signed-in caller or an admin declares `@UseGuard(AuthenticatedUserGuard)` or `@UseGuard(AdminUserGuard)`, which check the token with the `Authenticate` or `AuthenticateAdmin` RPC of `AccessTokenServiceClient` before the body is validated; the auth service checks roles. Only an operation that needs the token or its user itself, such as sign-out or the current user, reads it with `@BearerToken()`. It never takes a role from a request and never exposes an operation that grants one: admin users are created only through the internal auth gRPC service. It may call `UserServiceClient`, such as `FindMany` for `GET /v1/users`, but never its `CreateWithPassword` or `CreateWithOAuthIdentity` RPCs, which create a user with the roles the caller chooses; sign-up goes through `UserSelfServiceClient`, which always creates a member. A cart operation always sends the user of the access token, never one from the request, and no operation completes a cart: `Complete` of `CartServiceClient` is for a checkout that has the user's agreement to the amount.

Every service runs as several instances behind an autoscaling group, and any request can reach any instance. State that a rule depends on, such as attempt counts, rate limits, used nonces, locks, and sessions, lives in PostgreSQL or Redis and never in process memory, not even as a fallback. When that store is unavailable, refuse the operation instead of counting or checking per instance. [Running many instances](docs/architecture/instances.md) describes what process memory may hold.

Configuration comes from the environment. Do not hardcode infrastructure addresses.

`start` runs a service. `start:dev` also starts that service's dev dependencies. Those dependencies live in `packages/backend/tools/docker`.

Shoppers search products in an Elasticsearch index that the product application owns. It is a read model of the published products: `@pimiento/backend-product-amqp` consumes the product application's own events and writes it, and `@pimiento/backend-product-grcp` reads it with `IndexedProductService`. Every use case that changes a product or a variant publishes through `ProductEventOutputPort`, and never writes the index itself. [Product search](docs/architecture/backend/product-search.md) describes the rules.

## Frontend

The storefront is a Next.js App Router application styled with Tailwind CSS. It owns no business rule: it calls the HTTP service and imports the contract types from `@pimiento/backend-http`.

Operations that need no session (sign-up, email verification, password reset, product search suggestions) call the HTTP API from the browser, so the attempt limits count the shopper's address. Operations that create, read or end a session (sign-in, sign-out, the account page) run on the storefront server through Server Actions and server components. Sessions hold the access token, live in Redis, and fail closed, like any other shared state. Sign-in names the shopper's address to the HTTP service with the forwarding secret, as [sessions](docs/architecture/frontend/sessions.md#shopper-address) describes.

Source is split into `src/app` (routes only) and feature folders with `models`, `calculations`, `data`, `api`, `server`, `actions`, `components`, and `fixtures`. Every module in `server/` imports `server-only`.

## Rules

- Never keep shared state in process memory. Every service runs as many instances. Counts, limits, nonces, locks, and sessions go to PostgreSQL or Redis and fail closed when it is down.
- Follow [unit testing](docs/testing/unit-testing.md) for every new module. Colocate `*.spec.ts` (or `*.spec.tsx` for a component) with the source. Cover each input and each code path with the nested `describe` structure in that doc.
- Never skip a test: no `skip`, `skipIf`, `runIf`, or `todo`, and no early return when a service or a variable is missing. A test that cannot run fails, as [integration testing](docs/testing/integration-testing.md#never-skip-a-test) describes.
- Shared test data goes in fixture classes, as described in [fixtures](docs/testing/fixtures.md).
- Domain models are interfaces and type aliases. When a new concept is close to an existing model, add new interfaces and aliases. Leave the existing model unchanged.
- Avoid `instanceof`: a package manager may install two copies of a package, and a value made by one copy fails `instanceof` against the other. Prefer the class's static `is`, then the check its library offers, then a structural check of what the code reads. Use `instanceof` only for JavaScript built-ins, for a value made and checked through the same dependency of the same package, or when nothing else tells the values apart. Each of our error classes sets a `Symbol.for('<package name>/is<ErrorName>')` property to `true` in its constructor and exposes a static `is` type guard. [Type checks](docs/architecture/backend/index.md#type-checks) describes the rule.
- Class members are private with ECMAScript private names (`#name`), never the TypeScript `private` or `protected` modifiers. TypeScript allows no `#` in constructor parameter properties, so declare the field, take the dependency as a plain constructor parameter, and assign it in the constructor.
- A query parameter with several values repeats its name once per value (`?ids=a&ids=b`, OpenAPI `form` style with `explode: true`), never a separator-joined string. Declare it with `buildOneOrManyQuerySchema` and list it under `explodedQueryParameters`, as [HTTP](docs/architecture/backend/http.md#query-parameters) describes.
- Write HTTP header names in lowercase (`authorization`, `content-type`, `pimiento-client-address`) in code and docs. Header names are case-insensitive, so one spelling keeps them searchable.
- Commands and queries dispatched on the buses are classes decorated with `@Command` or `@Query` from `@inversifyjs/framework-cqrs`. Payload pieces that are not dispatched on their own stay interfaces or aliases.
- A persistence port reads only through `findMany` and `findOne`. Never add `search`, `list`, `findById`, `findByIds`, `findBy<Anything>`, or any other find method to one, and never add a second find query for an entity. To look an entity up another way, add an optional filter to `<Entity>FindFilters` and a block to its builder.
- An input port and a protobuf service read an entity only through `findMany` and `findOne` (`FindMany` and `FindOne` RPCs), both over the one `<Entity>FindQuery`. Never add a `Find`, `Get`, `Search`, `List`, or `FindBy<Anything>` RPC or method: add an optional filter to `<Entity>FindFilters` instead. An entity read on its own has its own protobuf service, such as `GeoZoneService` beside `ServiceZoneService`.
- A gRPC find never fails because a parent does not exist: it scopes by filters (`store_ids`, `fulfillment_set_ids`) and answers nothing. A caller that must tell an empty list from a missing parent asks for the parent with `FindOne`.
- An empty `repeated` filter of a gRPC find is not set, so it does not restrict. A gRPC service reads one with `readRepeatedFilter` from `@pimiento/backend-grpc`, and a caller with no identifiers to look up answers without calling.
- A find query always has a `filters` property, and `filters` holds only conditions. Pagination, sorting, and other read options are properties of the query. `findMany` answers an array, and `findOne` answers `(await this.findMany(query))[0] ?? null`, never a query of its own.
- A persistence adapter builds its criteria with `<Entity>WhereInputFromFindFiltersBuilder` in `adapter/prisma/builders`, which takes the filters and not the query, so updates and deletes reuse it. Never build a `where` from find filters inline in an adapter.
- A read that answers another entity is not an extra method: it is another persistence port with its own find query, such as `PasswordCredentialPersistenceOutputPort` beside `UserPersistenceOutputPort`.
- A handler calls a port. It does not import Prisma or another infrastructure client, and it does not send on a bus.
- An application never depends on another application package, and an input port sends only its own application's commands and queries. Another application is reached through its gRPC service, from an adapter behind an output port.
- A library has no commands, queries, handlers, or input ports, and never depends on an application. An application imports a library's models and errors, never its infrastructure classes: those sit behind an output port. A service that loads an application also loads the container modules of the libraries it uses and validates their environment.
- A Prisma adapter implements the port and receives the client through `@injectPrismaClient`. `@injectPrismaClient` reads one global identifier, so a process loads one Prisma application, as [hexagonal architecture](docs/architecture/backend/hexagonal.md) describes.
- Bind handlers with `.toSelf().inSingletonScope()`. Bind a port identifier to the adapter in the feature `ContainerModule`.
- In-process commands use `SyncTransportDeclaration`. Add another transport only when the task asks for it.
- An event for other processes goes out through an output port whose adapter sends an `@Event` on the event bus. The `@Event` declares the AMQP transport it is published to (an `@EventHandler`'s transports are where it is consumed), and the service passes the transport from `@pimiento/backend-amqp` to `CqrsProvider`. Auth publishes `auth.users.created` and `auth.users.deleted` to the `users.events` topic exchange this way, with the addresses, subjects, and serializers of its events contract package, `@pimiento/backend-auth-user-events`, store publishes `store.stores.created` and `store.stores.deleted` to `stores.events` with `@pimiento/backend-store-store-events`, fulfillment publishes `fulfillment.shipping-profiles.created` and `fulfillment.shipping-profiles.deleted` to `shipping-profiles.events` with `@pimiento/backend-fulfillment-events`, tax publishes `tax.tax-classes.created` and `tax.tax-classes.deleted` to `tax-classes.events` with `@pimiento/backend-tax-events`, and product publishes `product.products.created`, `product.products.updated`, and `product.products.deleted` to `products.events` with `@pimiento/backend-product-events`. Exchanges and queues live in the broker definitions (`packages/backend/tools/docker/rabbitmq/definitions.json` for dev), never in code.
- A package `index.ts` exports domain types, application commands and queries, and container modules. Adapters and handlers stay internal.
- Backend packages import local ESM modules with a `.js` extension. Frontend packages import them with their source extension (`.ts`, `.tsx`), as [frontend tooling](docs/architecture/frontend/tooling.md) explains.
- `src/generated/**` is generated. Change the source, then let `pnpm run build` regenerate it. Gitignore it, and ignore it in lint and format.
- Copy `.gitignore` and `.npmignore` from an existing package when adding one.
- A gRPC service uses `@inversifyjs/grpc-core` and `@inversifyjs/grpc-js`. Its error filter throws a `GrpcError` whose metadata comes from `buildGrpcErrorMetadata`, with a reason from its contract's enum.
- The HTTP service never imports an application package, and never creates a user through `UserServiceClient`. Lint forbids importing any `@pimiento/backend-*-application` package there, and calling `createWithPassword`, `createWithOAuthIdentity`, or `complete`, in specs too.
- The HTTP service uses `@inversifyjs/http-core`, `@inversifyjs/http-hono`, `@inversifyjs/http-open-api`, and `@inversifyjs/open-api-validation`.
- Every service serves Prometheus metrics on its own port with `@pimiento/backend-metrics`. A gRPC service adds `buildServerCallDurationInterceptor` from `@pimiento/backend-grpc`, and the HTTP service records requests with `@hono/otel`, as [metrics](docs/architecture/backend/metrics.md) describes.
- Backend environment variables are validated with a zod schema in the package's `env` feature and parsed with `parseEnvironment` from `@pimiento/backend-env`, as the [backend architecture](docs/architecture/backend/index.md#environment) describes. Never read an unvalidated variable.
- Frontend configuration is read at request time with `readWebEnvironment()`. Never use `NEXT_PUBLIC_*` variables.
- A frontend client component never imports a `server/` module. Secrets, Redis, and internal URLs stay on the server.

## Checks

From the repository root:

```bash
pnpm --filter @pimiento/backend-docker run start:integration
pnpm run lint
pnpm run test:uncommitted
```

Turbo runs `build` before `lint` and `test:uncommitted`. `build` regenerates generated code and typechecks. `start:integration` starts the databases and the Redis the integration tests need, and they fail without them.

When a change affects the HTTP API, also run the end-to-end suite with the system running (`pnpm start:dev`), as its [AGENTS.md](packages/backend/tools/e2e/AGENTS.md) describes:

```bash
pnpm test:e2e
```
