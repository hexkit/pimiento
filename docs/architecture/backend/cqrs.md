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
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
  }

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    await this.#serviceZonePersistenceOutputPort.createMany(command);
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

## Other applications and libraries

The process buses carry only the application's own commands and queries. An input port never sends another application's command or query, and an application package never depends on another application package. Reaching another application's gRPC service or a library with infrastructure is an outward call, so a handler makes it through an output port, as [applications, libraries, and services](./index.md#applications-libraries-and-services) describes.

Auth sends a mail through its own command. The input port sends it like any other:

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

`SendMailCommandHandler` calls `MailDeliveryOutputPort`, which the container binds to `MailSender` from `@pimiento/backend-mail`. With `SyncTransportDeclaration` the handler runs inside the same call, so a delivery error reaches the input port, which decides what to do when its own writes succeeded and the mail failed.
