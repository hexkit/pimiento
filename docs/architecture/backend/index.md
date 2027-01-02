# Backend architecture

Pimiento backend code uses [CQRS](./cqrs.md) inside a [hexagonal](./hexagonal.md) layout.

A use case enters as a command or a query. A handler in the application layer performs the use case by calling ports. Adapters implement those ports and talk to infrastructure.

```mermaid
flowchart LR
  grpc[gRPC service]
  http[HTTP service]
  inputPort[Input port]
  commandBus[Command bus]
  queryBus[Query bus]
  commandHandler[Command handler]
  queryHandler[Query handler]
  port[Output port]
  prismaAdapter[Prisma adapter]
  library[Library class]
  grpcAdapter[gRPC client adapter]
  otherGrpc[Another gRPC service]

  http -- gRPC client --> grpc
  grpc --> inputPort
  inputPort --> commandBus
  inputPort --> queryBus
  commandBus --> commandHandler
  queryBus --> queryHandler
  commandHandler --> port
  queryHandler --> port
  port --> prismaAdapter
  port --> library
  port --> grpcAdapter
  grpcAdapter -- gRPC client --> otherGrpc
```

Each feature keeps the same layers:

- **Domain** holds models and calculations.
- **Application** holds commands, queries, handlers, and ports.
- **Adapter** holds infrastructure, including persistence and composition.

A command handler and a query handler both depend on output ports. An output port is how the application calls outward. An adapter implements that port. A driving service calls an input port. The input port sends commands and queries on the buses. A driving service does not use the command bus, the query bus, or an event bus. An application never calls another application in the same process: applications reach each other through their services, as [applications, libraries, and services](#applications-libraries-and-services) describes. The [hexagonal](./hexagonal.md) doc describes both directions. The [CQRS](./cqrs.md) doc describes how to declare commands, queries, and handlers. The [gRPC](./grpc.md) doc describes a driving gRPC service. The [HTTP](./http.md) doc describes the public HTTP service, an API gateway that calls the gRPC services.

## Applications, libraries, and services

Backend packages come in three kinds:

- An **application** (`packages/backend/apps/<name>/application`) owns use cases and their state: commands, queries, handlers, ports, and adapters. It never depends on another application package.
- A **library** (`packages/backend/libraries/<name>`) is shared code with no use case of its own: rules such as `@pimiento/backend-email-address` and the codes of `@pimiento/backend-iso-3166`, helpers such as `@pimiento/backend-grpc`, or a capability over infrastructure such as `@pimiento/backend-mail`, which delivers mail over SMTP, and `@pimiento/backend-amqp`, which connects a process to the message broker over AMQP 1.0. A library has no commands, queries, handlers, buses, or input ports, and never depends on an application.
- A **contract package** (`packages/backend/apps/<name>/<contract>`) is the wire contract of an application's process: a gRPC contract package holds the protobuf files, the generated client, and the error reasons of one gRPC service, and an events contract package holds the addresses, subjects, and parsers of the events one application publishes. Each process has exactly one contract package per transport. A gRPC service that serves several protobuf services, such as store's `StoreService` and `StoreManagerService`, ships them all in its one contract package, under one proto package. Never split a contract package per entity or per protobuf service: a caller of a service imports one package for it, as [gRPC](./grpc.md#contract-packages) describes.
- A **service** (`packages/backend/services/<name>`) is a process. A gRPC service drives one application. An AMQP listener service, such as `@pimiento/backend-store-amqp`, `@pimiento/backend-fulfillment-amqp`, `@pimiento/backend-price-amqp`, `@pimiento/backend-product-amqp`, `@pimiento/backend-tax-amqp`, or `@pimiento/backend-cart-amqp`, drives one application from the events of others. The HTTP service is the public API gateway in front of the gRPC services.

Applications reach each other only through services. The HTTP service calls gRPC services, as [HTTP](./http.md#calling-grpc-services) describes. A gRPC service may call another gRPC service: the application it drives declares an output port, and an adapter in that application implements the port with the client from the other service's contract package. It calls each RPC with `callGrpcUnary` and a deadline, maps the failure reasons it expects to its own errors by `ErrorInfo` domain and reason, and reads the address from its environment. The called service trusts its caller, so the calling application performs the checks the [trust boundary](./grpc.md#trust-boundary) gives it.

An application uses a library with infrastructure through an output port, like any other infrastructure. When a library class already has the port's shape, the feature container module binds the port to it, with no forwarding adapter. The application layer may import the library's models and errors, never its infrastructure classes. The service loads the library's container modules and validates its environment at start-up. A library of pure rules, such as `@pimiento/backend-email-address`, is imported in any layer.

Mail is the example. Auth's input ports send auth's own `SendMailCommand`. `SendMailCommandHandler` calls `MailDeliveryOutputPort`, and auth's `MailContainerModule` binds that port to `MailSender` from `@pimiento/backend-mail`. The input ports catch `MailRejectedError` and `MailServerUnavailableError` from the library. The auth gRPC service loads the library's `EnvContainerModule` and `MailSmtpContainerModule`, lists the `PIMIENTO_MAIL_*` variables in its process environment list, its `turbo.json` `start` environment, and its `.env.example`, and reads the mail `EnvironmentService` before it listens.

Events are the other example. Auth's create and delete handlers call `UserEventOutputPort`, whose adapter sends `UsersCreatedEvent` or `UsersDeletedEvent` on the event bus, and the event declares its AMQP transport with `amqpConnectionIdentifier` from `@pimiento/backend-amqp`. The auth gRPC service loads the library's `EnvContainerModule` and `AmqpContainerModule`, passes its transport provider to `CqrsProvider`, lists `PIMIENTO_AMQP_URL` in its process environment list, both `turbo.json` environments, and its `.env.example`, and reads the AMQP `EnvironmentService` before it listens. [CQRS](./cqrs.md#events-across-processes) describes the flow. An application that must point at an entity another application owns keeps an [entity reference](./entity-references.md): a local table of the owner's identifiers, kept in step by the owner's events and resolved through the owner's gRPC service. The store application's `UserEntityRef` is one: the store gRPC service resolves a user through auth's `FindMany` before it makes the user a store manager, and the store listener service applies auth's user events. The fulfillment application's `StoreEntityRef` is another: store's create and delete handlers publish through `StoreEventOutputPort`, the fulfillment listener service applies those events, and the fulfillment gRPC service resolves a store through `StoreDirectoryOutputPort`, which asks store's `FindMany` RPC, before it creates a fulfillment set or a shipping profile. The product application keeps a `StoreEntityRef`, a `ShippingProfileEntityRef`, and a `TaxClassEntityRef`, which the product listener service keeps in step with the events of store, fulfillment, and tax. The cart application keeps a `StoreEntityRef` and a `UserEntityRef`, and asks the product, price, and fulfillment gRPC services on every read of an open cart instead of copying their data. It calculates no tax itself: once a cart has no issues, `TaxedCartResolver` sends its items, its shipping methods, and its addresses to `Calculate` of the tax gRPC service through `TaxCalculationOutputPort`, and a completed cart keeps the answer. The price set of a shipping option or of a product variant needs no reference and no events: only the fulfillment or the product application writes it, through its price set output port, which calls the price gRPC service, as [entity references](./entity-references.md#entities-only-you-write) describes.

Some libraries serve services and no application. `@pimiento/backend-metrics` is one: every service loads its container modules to serve Prometheus metrics, as [metrics](./metrics.md) describes.

Every service runs as many instances behind an autoscaling group. [Running many instances](../instances.md) describes which state goes to a shared store and what process memory may hold.

## Type checks

`instanceof` compares a value with one copy of a class. A package manager may install two copies of a package: two versions, or one version resolved twice for different peer dependencies, as pnpm does with `@prisma/client` in this workspace. A value made by one copy fails `instanceof` against the other. Values cross package boundaries all the time: a service catches the errors of the application it drives, an application catches the errors of a library, and the HTTP service reads the failures of the gRPC clients.

Avoid `instanceof`. Recognize a value, in order of preference:

1. With the static `is` of its class. Our errors have one, as [errors](#errors) describes, and so do some libraries' errors, such as `InversifyOpenApiValidationError.is`.
2. With the check its library or the language offers, such as `Array.isArray` or `Buffer.isBuffer`.
3. With a structural check of what the code reads from it. `isGrpcServiceError` accepts metadata with a `get` method, the only method `readGrpcErrorDetails` calls, instead of checking `instanceof Metadata`.

`instanceof` is fine when it is safe or there is no other choice:

- The class is a JavaScript built-in, such as `Error` or `SyntaxError`, which every package shares.
- The value is made and checked through the same dependency of the same package. A Prisma adapter checks `Prisma.PrismaClientKnownRequestError` from the client it calls, and `OAuthIdTokenJoseAdapter` checks `errors.JWKSNoMatchingKey` from the `jose` it calls.
- The class offers no `is`, and no structural check tells its values apart.

Specs may use `toBeInstanceOf`, since a test loads one copy of each class.

### Errors

Each error class marks its instances with a registered symbol, `Symbol.for('<package name>/is<ErrorName>')`, set to `true` in the constructor, and recognizes them with a static `is` type guard. Every copy of the package registers the same symbol, so `is` recognizes the errors of any copy:

```ts
const isStoreNotFoundErrorSymbol: unique symbol = Symbol.for(
  '@pimiento/backend-store-application/isStoreNotFoundError',
);

export class StoreNotFoundError extends Error {
  public readonly [isStoreNotFoundErrorSymbol]: true;

  constructor(cause?: unknown) {
    super('Store was not found', { cause });
    this[isStoreNotFoundErrorSymbol] = true;
    this.name = 'StoreNotFoundError';
  }

  public static is(value: unknown): value is StoreNotFoundError {
    return (
      typeof value === 'object' &&
      value !== null &&
      isStoreNotFoundErrorSymbol in value &&
      value[isStoreNotFoundErrorSymbol] === true
    );
  }
}
```

A subclass inherits `is` from its parent, so an error that extends another error declares its own symbol and its own `is`.
## Environment

Each application, each library with infrastructure, and the HTTP service read their own environment variables. An `env` feature declares a zod schema that validates every variable and transforms them into the package's `Environment`. Its builder passes the raw process environment to `parseEnvironment` from `@pimiento/backend-env`, which throws one `EnvironmentInvalidError` naming every invalid variable, and every invalid entry of a comma-separated list by its position. Messages name the variable and never its value. That library also holds the schemas several packages share: integers in a range, comma-separated lists, non-empty strings, and PostgreSQL URLs.

A service loads its configuration with `ConfigContainerModule` and one source, `firstPresent([envFile(), processEnv({ pick })])`. A service with a `.env` file reads only that file, so the file holds every variable and process variables are ignored. A service without one reads the process variables named in its process environment list. The two sources are never merged.
