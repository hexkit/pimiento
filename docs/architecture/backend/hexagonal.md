# Hexagonal architecture

Each feature has three layers.

| Layer | Folder | Responsibility |
| --- | --- | --- |
| Domain | `src/<feature>/domain` | Models and calculations. Interfaces and type aliases. No Inversify, Prisma, or CQRS decorators. |
| Application | `src/<feature>/application` | Commands, queries, handlers, and ports. |
| Adapter | `src/<feature>/adapter` | Infrastructure. Prisma adapters and Inversify container modules live here. |

Dependency direction goes inward. Domain imports nothing from application or adapter. Application imports domain and defines ports. Adapters import application ports and implement them.

```text
src/<feature>/
  domain/models/
  domain/calculations/
  application/models/
  application/handlers/
  application/ports/
  adapter/prisma/adapters/
  adapter/inversify/modules/
```

## Ports

An output port is an interface the application owns, plus a `ServiceIdentifier` symbol. Handlers inject the symbol. The container binds that symbol to an adapter.

An output port is how the application calls outward: persistence, a library with infrastructure such as mail delivery, a message broker such as the one auth publishes `users.created` to through `UserEventOutputPort`, another application's gRPC service, or any other driven dependency. An application never reaches another application in the same process, as [applications, libraries, and services](./index.md#applications-libraries-and-services) describes. For example:

```ts
export const serviceZonePersistenceOutputPortIdentifier: ServiceIdentifier<ServiceZonePersistenceOutputPort> =
  Symbol.for('fulfillment.ServiceZonePersistenceOutputPort');

export interface ServiceZonePersistenceOutputPort {
  createMany(command: CreateManyServiceZoneCommand): Promise<void>;
  deleteMany(command: DeleteManyServiceZoneCommand): Promise<void>;
  findMany(query: ServiceZoneFindQuery): Promise<ServiceZone[]>;
}
```

A driving adapter calls an input port. It does not use the command bus, the query bus, or an event bus. Put the input port under `application/ports` and name it `InputPort`. An input port the application fulfills is that class. The class sends a command, a query, or a command and then a query when the caller needs the saved state. A feature can have an input port and an output port at the same time.

`ServiceZoneManagementInputPort.find` is the application method a driving adapter calls. The method sends `ServiceZoneFindQuery` on the query bus:

```ts
public async find(
  properties: Partial<ServiceZoneFindQuery>,
): Promise<ServiceZone[]> {
  return this.queryBus.send<ServiceZone[]>(
    new ServiceZoneFindQuery(properties),
  );
}
```

Port methods speak in domain and application types. Prisma types stay inside the Prisma adapter.

## Adapters

An adapter is `@injectable()` and implements the port. Infrastructure clients are constructor dependencies. Mapping between infrastructure and domain types stays in the adapter.

```ts
@injectable()
export class ServiceZonePersistencePrismaAdapter implements ServiceZonePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyServiceZoneCommand,
  ): Promise<void> {
    // Map the command to infrastructure input and persist it.
  }

  public async deleteMany(
    command: DeleteManyServiceZoneCommand,
  ): Promise<void> {
    // Delete the service zones and their geo zones in one transaction.
  }

  public async findMany(query: ServiceZoneFindQuery): Promise<ServiceZone[]> {
    // Query infrastructure and map the rows back to domain models.
  }
}
```

The container binds the port symbol to the adapter:

```ts
options
  .bind(serviceZonePersistenceOutputPortIdentifier)
  .to(ServiceZonePersistencePrismaAdapter)
  .inSingletonScope();
```

When a library class already has the port's shape, the container binds the port to that class, with no adapter that only forwards to it. Auth binds its mail port to `MailSender` from `@pimiento/backend-mail`:

```ts
options
  .bind(mailDeliveryOutputPortIdentifier)
  .to(MailSender)
  .inSingletonScope();
```

`@injectPrismaClient` reads `Symbol.for('@inversifyjs/prisma/PrismaClient')`. `PrismaContainerModule` binds that symbol when it is constructed with `options.factory`. The `options.value` constructor binds the `PrismaClient` class instead, so pair `@injectPrismaClient` with the factory options.

That symbol is global, so a container holds one client under it. Each process loads one Prisma application: an application's own gRPC service loads it, and the HTTP service, an API gateway, loads none. A process that needs a second application's data calls that application's gRPC service.

The client is a resolved value without a scope, so each resolution builds a new client and a new connection pool. Inject it only into the application's singleton Prisma adapters, which resolve it once.

## Package exports

The package entry exports domain types, application commands and queries, and container modules. Adapters and handlers stay inside the package. Callers compose a container module. They do not construct an adapter.
