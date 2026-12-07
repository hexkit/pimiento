# Architecture

Pimiento backend code uses [CQRS](./cqrs.md) inside a [hexagonal](./hexagonal.md) layout.

A use case enters as a command or a query. A handler in the application layer performs the use case by calling ports. Adapters implement those ports and talk to infrastructure.

```mermaid
flowchart LR
  grpc[gRPC service]
  commandBus[Command bus]
  queryBus[Query bus]
  commandHandler[Command handler]
  queryHandler[Query handler]
  port[Output port]
  adapter[Prisma adapter]

  grpc --> commandBus
  grpc --> queryBus
  commandBus --> commandHandler
  queryBus --> queryHandler
  commandHandler --> port
  queryHandler --> port
  port --> adapter
```

Each feature keeps the same layers:

- **Domain** holds models and calculations.
- **Application** holds commands, queries, handlers, and ports.
- **Adapter** holds infrastructure, including persistence and composition.

A command handler and a query handler both depend on ports. An output port is how the application calls outward. An adapter implements that port. A driving service calls an input port or sends commands and queries on the buses. The [hexagonal](./hexagonal.md) doc describes both directions. The [CQRS](./cqrs.md) doc describes how to declare commands, queries, and handlers. The [gRPC](./grpc.md) doc describes a driving gRPC service.
