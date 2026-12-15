# CQRS

CQRS comes from `@inversifyjs/framework-cqrs`. Commands change state and return nothing. Queries read state and return a result. Handlers are the only classes the buses call.

In-process dispatch uses `SyncTransportDeclaration` on the command handler. `CqrsProvider` installs that transport. Add another transport only when the task asks for it.

Import `reflect-metadata` from the command or query module so the decorators can record metadata.

## Commands

A command dispatched on the command bus is a class with `@Command`. The identifier is stable and names the use case.

`CreateManyServiceZoneCommand` carries the service zones to create. The nested `CreateServiceZoneCommand` and `CreateGeoZoneCommand` are an interface and a type alias. They ride inside the command. They are not separate bus messages.

```ts
@Command({
  identifier: 'fulfillment.serviceZone.createMany',
})
export class CreateManyServiceZoneCommand {
  public readonly serviceZones: readonly CreateServiceZoneCommand[];

  constructor(serviceZones: readonly CreateServiceZoneCommand[]) {
    this.serviceZones = serviceZones;
  }
}
```

The handler is `@CommandHandler` plus `@injectable()`. `handle` receives the command and calls an output port.

```ts
@CommandHandler({
  command: CreateManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyServiceZoneCommandHandler {
  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    private readonly serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {}

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    await this.serviceZonePersistenceOutputPort.createMany(command);
  }
}
```

Bind the handler to itself:

```ts
options
  .bind(CreateManyServiceZoneCommandHandler)
  .toSelf()
  .inSingletonScope();
```

The input port sends `new CreateManyServiceZoneCommand(...)` through the command bus. The bus resolves this handler because of the decorator and the binding.

## Queries

A query dispatched on the query bus is a class with `@Query`. Optional fields are constructor properties. Assign them as `T | undefined` so a missing value stays representable under `exactOptionalPropertyTypes`.

```ts
@Query({
  identifier: 'fulfillment.serviceZone.find',
})
export class ServiceZoneFindQuery {
  public readonly ids: readonly string[] | undefined;
  public readonly includeGeoZones: GeoZoneInclusionFilter | undefined;

  constructor(
    properties: Partial<ServiceZoneFindQuery>,
  ) {
    this.ids = properties.ids;
    this.includeGeoZones = properties.includeGeoZones;
  }
}
```

The handler implements `CqrsQueryHandler<ServiceZoneFindQuery, ServiceZone[]>` and returns the port result:

```ts
@QueryHandler({
  query: ServiceZoneFindQuery,
})
@injectable()
export class ServiceZoneFindQueryHandler implements CqrsQueryHandler<
  ServiceZoneFindQuery,
  ServiceZone[]
> {
  public async handle(query: ServiceZoneFindQuery): Promise<ServiceZone[]> {
    return this.serviceZonePersistenceOutputPort.findMany(query);
  }
}
```

Bind the query handler the same way as a command handler. The input port sends the query through the query bus. `ServiceZoneManagementInputPort.find` sends `ServiceZoneFindQuery`.

## Identifiers

Command and query identifiers are strings scoped by application and use case, for example `fulfillment.serviceZone.createMany` and `fulfillment.serviceZone.find`. Keep the identifier on the class that the bus routes. Nested payload types do not get identifiers.

## Process buses

A process has one command bus, one query bus, and one event bus. `@pimiento/backend-common` exports `commandBusIdentifier`, `queryBusIdentifier`, and `eventBusIdentifier` for those buses. Application code injects those identifiers. It does not declare a bus identifier of its own. A driving service binds the buses from one `CqrsProvider` onto those identifiers.

## Callers

The input port uses the command bus to call commands and the query bus to call queries. A driving adapter calls the input port. It does not use the command bus, the query bus, or an event bus.

## Calling another application

One application calls another in the same process through the process buses. An input port sends a command or a query that the other application package exports, the same way it sends its own. For example, an auth input port sends `SendMailCommand` from `@pimiento/backend-mail-application`, and the mail handler delivers it.

```ts
await this.commandBus.send(
  new SendMailCommand({
    html,
    id: this.uuidV4Generator.generate(),
    subject,
    text,
    to: user.email,
  }),
);
```

- Only input ports send another application's commands and queries. A handler calls its output ports and never sends on a bus, so a use case's writes stay in one handler.
- Send only what the other package exports from its `index.ts`. Never import its handlers, adapters, or ports.
- The sending package lists the other package in `dependencies`. Application packages form an acyclic graph: if B sends to A, A never depends on B.
- Every service that loads the sending application also loads the container modules of each application it sends to. It reads their environment too: their variable names join the service's process environment list, its `turbo.json` `start` environment, and its `.env.example`. A missing handler is a runtime failure, so the service's container spec sends each such command or query once.
- When two packages export the same name, such as `EnvironmentService`, the service aliases one on import.
- With `SyncTransportDeclaration` the other handler runs inside the same call. Its errors reach the input port's caller unchanged, and its writes are not part of the sender's transaction. The sender decides what to do when its own write succeeded and the other application failed.

Do not wrap another application's command in an output port whose adapter only forwards it to the bus. The bus already separates the sender from the handler, and another transport can later carry the same command to another process without changing the sender.
