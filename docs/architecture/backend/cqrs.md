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

## Events across processes

An application announces a fact to other processes with an event. Auth announces every user it stores with a `users.created` message whose body is `{"ids":["<id>"]}`.

The handler that stored the user calls an output port, `UserEventOutputPort.publishCreated`, after the persistence call resolves. A handler never sends on a bus, and a refused create publishes nothing. `UserEventCqrsAdapter` implements the port: it sends `UsersCreatedEvent`, an `@Event` class, on the process event bus. The event bus hands the event to its transport and returns without waiting, so a broker failure never fails the create.

The event declares where it goes. The `transports` of an `@Event` or `@Command` are where the message is sent, and the `transports` of its handlers are where it is received from. `UsersCreatedEvent` declares one `Amqp1Dot0TransportDeclaration` for the address `/exchanges/users.created` and the connection `amqpConnectionIdentifier`, and auth declares no handler for it. A message declaration never makes a transport receive, and the publishing service runs the transport with listeners disabled anyway.

The service owns the connection. It loads the container modules of `@pimiento/backend-amqp` and passes the transport provider bound to `amqpTransportProviderIdentifier` to its `CqrsProvider`. The application imports only `amqpConnectionIdentifier` from the library. With `@inversifyjs/framework-cqrs-amqp` 0.4.0, `CqrsProvider.provide` waits for the first connection: a service that cannot reach its broker at start-up fails to start. After the first connection opens, the transport reconnects on its own.

Delivery is at most once. The transport retries a send that certainly did not reach the broker (a released message, a lost connection, or a timeout before the message left the process) for up to 10 attempts within one minute. It never retries a send that may have reached the broker, so no message is published twice. A message it gives up on is logged without its body. On `SIGTERM` or `SIGINT` the service stops accepting calls, finishes the calls in flight, and drains pending sends for up to 10 seconds before it closes the connection. A hard kill loses pending messages.

The exchange is not declared from code: AMQP 1.0 has no declare frame, and the topology belongs to the broker definitions. The dev broker loads its definitions from `packages/backend/tools/docker/rabbitmq/definitions.json`.
