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
  adapter[Prisma adapter]
  otherHandler[Another application's handler]

  http -- gRPC client --> grpc
  grpc --> inputPort
  inputPort --> commandBus
  inputPort --> queryBus
  commandBus --> commandHandler
  commandBus --> otherHandler
  queryBus --> queryHandler
  commandHandler --> port
  queryHandler --> port
  port --> adapter
```

Each feature keeps the same layers:

- **Domain** holds models and calculations.
- **Application** holds commands, queries, handlers, and ports.
- **Adapter** holds infrastructure, including persistence and composition.

A command handler and a query handler both depend on output ports. An output port is how the application calls outward. An adapter implements that port. A driving service calls an input port. The input port sends commands and queries on the buses. A driving service does not use the command bus, the query bus, or an event bus. An input port may also send the commands and queries another application package exports, which is how one application calls another in the same process. The [hexagonal](./hexagonal.md) doc describes both directions. The [CQRS](./cqrs.md) doc describes how to declare commands, queries, and handlers, and how to call another application. The [gRPC](./grpc.md) doc describes a driving gRPC service. The [HTTP](./http.md) doc describes the public HTTP service, an API gateway that calls the gRPC services.

Every service runs as many instances behind an autoscaling group. [Running many instances](../instances.md) describes which state goes to a shared store and what process memory may hold.

## Environment

Each application and the HTTP service read their own environment variables. An `env` feature declares a zod schema that validates every variable and transforms them into the package's `Environment`. Its builder passes the raw process environment to `parseEnvironment` from `@pimiento/backend-env`, which throws one `EnvironmentInvalidError` naming every invalid variable, and every invalid entry of a comma-separated list by its position. Messages name the variable and never its value. That library also holds the schemas several packages share: integers in a range, comma-separated lists, non-empty strings, and PostgreSQL URLs.
