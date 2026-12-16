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
- A **library** (`packages/backend/libraries/<name>`) is shared code with no use case of its own: rules such as `@pimiento/backend-email-address`, helpers such as `@pimiento/backend-grpc`, or a capability over infrastructure such as `@pimiento/backend-mail`, which delivers mail over SMTP. A library has no commands, queries, handlers, buses, or input ports, and never depends on an application.
- A **service** (`packages/backend/services/<name>`) is a process. A gRPC service drives one application. The HTTP service is the public API gateway in front of the gRPC services.

Applications reach each other only through services. The HTTP service calls gRPC services, as [HTTP](./http.md#calling-grpc-services) describes. A gRPC service may call another gRPC service: the application it drives declares an output port, and an adapter in that application implements the port with the client from the other service's contract package. It calls each RPC with `callGrpcUnary` and a deadline, maps the failure reasons it expects to its own errors by `ErrorInfo` domain and reason, and reads the address from its environment. The called service trusts its caller, so the calling application performs the checks the [trust boundary](./grpc.md#trust-boundary) gives it.

An application uses a library with infrastructure through an output port, like any other infrastructure. When a library class already has the port's shape, the feature container module binds the port to it, with no forwarding adapter. The application layer may import the library's models and errors, never its infrastructure classes. The service loads the library's container modules and validates its environment at start-up. A library of pure rules, such as `@pimiento/backend-email-address`, is imported in any layer.

Mail is the example. Auth's input ports send auth's own `SendMailCommand`. `SendMailCommandHandler` calls `MailDeliveryOutputPort`, and auth's `MailContainerModule` binds that port to `MailSender` from `@pimiento/backend-mail`. The input ports catch `MailRejectedError` and `MailServerUnavailableError` from the library. The auth gRPC service loads the library's `EnvContainerModule` and `MailSmtpContainerModule`, lists the `PIMIENTO_MAIL_*` variables in its process environment list, its `turbo.json` `start` environment, and its `.env.example`, and reads the mail `EnvironmentService` before it listens.

Every service runs as many instances behind an autoscaling group. [Running many instances](../instances.md) describes which state goes to a shared store and what process memory may hold.

## Environment

Each application, each library with infrastructure, and the HTTP service read their own environment variables. An `env` feature declares a zod schema that validates every variable and transforms them into the package's `Environment`. Its builder passes the raw process environment to `parseEnvironment` from `@pimiento/backend-env`, which throws one `EnvironmentInvalidError` naming every invalid variable, and every invalid entry of a comma-separated list by its position. Messages name the variable and never its value. That library also holds the schemas several packages share: integers in a range, comma-separated lists, non-empty strings, and PostgreSQL URLs.
