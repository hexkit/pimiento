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
  adapter/prisma/builders/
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
  findOne(query: ServiceZoneFindQuery): Promise<ServiceZone | null>;
}
```

A persistence port reads with `findMany` and `findOne` and nothing else, as [persistence ports](#persistence-ports) describes.

A driving adapter calls an input port. It does not use the command bus, the query bus, or an event bus. Put the input port under `application/ports` and name it `InputPort`. An input port the application fulfills is that class. The class sends a command, a query, or a command and then a query when the caller needs the saved state. A feature can have an input port and an output port at the same time.

An input port reads an entity with the same two methods as a [persistence port](#persistence-ports), `findMany` and `findOne`, both over the entity's one find query. `ServiceZoneManagementInputPort.findMany` sends `ServiceZoneFindQuery` on the query bus, and `findOne` answers its first result:

```ts
public async findMany(
  properties: ServiceZoneFindQuery,
): Promise<ServiceZone[]> {
  return this.#queryBus.send<ServiceZone[]>(
    new ServiceZoneFindQuery(properties),
  );
}

public async findOne(
  properties: ServiceZoneFindQuery,
): Promise<ServiceZone | null> {
  const [serviceZone]: ServiceZone[] = await this.findMany(properties);

  return serviceZone ?? null;
}
```

A read of another entity goes in that entity's own input port, such as `GeoZoneManagementInputPort` beside `ServiceZoneManagementInputPort`. The [gRPC services](./grpc.md#reads) expose the same two reads.

Port methods speak in domain and application types. Prisma types stay inside the Prisma adapter.

### Persistence ports

A persistence port has exactly two find methods:

| Method | Takes | Answers |
| --- | --- | --- |
| `findMany` | the find query of the entity | every match, as an array |
| `findOne` | the same find query | the first result of `findMany`, or `null` |

There is no third one. Never add `search`, `list`, `findById`, `findByIds`, or `findBy<Anything>`: a new way to look an entity up is a new optional filter, not a new method.

Each entity has one find query, `<Entity>FindQuery`, and both methods take it. The query separates what matches from how the result is read:

- `filters` is a `<Entity>FindFilters` interface. It holds only the conditions an entity must meet. All the filters present must hold, an `undefined` filter does not restrict, and an empty list matches nothing.
- Pagination, sorting, and any other option are properties of the query beside `filters`, never inside it. `pagination` is the `Pagination` of `@pimiento/backend-common`, and `undefined` reads every match.

```ts
export interface ServiceZoneFindFilters {
  readonly fulfillmentSetIds?: readonly string[] | undefined;
  readonly ids?: readonly string[] | undefined;
  readonly includeGeoZones?: GeoZoneInclusionFilter | undefined;
  readonly nameLike?: string | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
```

Filters over an identifier are lists (`ids`, `storeIds`), so reading one entity and reading several use the same filter. A filter is required, not optional, when a read without it makes no sense, such as `ids` for an [entity reference](./entity-references.md) or `tokenHashes` for an access token.

A port answers one entity. When a read answers something else, that is another entity with its own port, find query, and filters: auth reads a password hash through `PasswordCredentialPersistenceOutputPort`, not through an extra method of `UserPersistenceOutputPort`.

The rule covers every store, not only PostgreSQL: `AccessTokenPersistenceOutputPort`, which Redis implements, and `IndexedProductPersistenceOutputPort`, which Elasticsearch implements, have the same two methods. It does not cover ports that are not persistence, such as `StoreDirectoryOutputPort`, which asks another service.

## Adapters

An adapter is `@injectable()` and implements the port. Infrastructure clients are constructor dependencies. Mapping between infrastructure and domain types stays in the adapter.

```ts
@injectable()
export class ServiceZonePersistencePrismaAdapter implements ServiceZonePersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #serviceZoneWhereInputBuilder: ServiceZoneWhereInputFromFindFiltersBuilder =
    new ServiceZoneWhereInputFromFindFiltersBuilder();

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
    const serviceZones: PrismaServiceZone[] =
      await this.#prismaClient.serviceZone.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        where: this.#serviceZoneWhereInputBuilder.build(query.filters),
      });

    return serviceZones.map((serviceZone: PrismaServiceZone): ServiceZone =>
      this.#toServiceZone(serviceZone),
    );
  }

  public async findOne(
    query: ServiceZoneFindQuery,
  ): Promise<ServiceZone | null> {
    const [serviceZone]: ServiceZone[] = await this.findMany(query);

    return serviceZone ?? null;
  }
}
```

`findOne` always delegates to `findMany`. It never builds a query of its own.

### Filter builders

One builder per entity turns the filters into the criteria of the infrastructure. It implements `Builder` from `@pimiento/backend-patterns`, lives in `adapter/prisma/builders`, and is named `<Entity>WhereInputFromFindFiltersBuilder`:

```ts
export class ServiceZoneWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ServiceZoneWhereInput,
  [ServiceZoneFindFilters]
> {
  public build(filters: ServiceZoneFindFilters): Prisma.ServiceZoneWhereInput {
    const where: Prisma.ServiceZoneWhereInput = {};

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    // One block per filter.

    return where;
  }
}
```

The builder receives the filters, not the query, because filters mean the same in a read and in a write. An update or a delete that selects rows by filters uses the same builder: `CurrencyPersistencePrismaAdapter.update` builds its `where` from `command.query.filters`, and the entity reference adapters delete with theirs. Filters with nothing set match every row, so a write must always set at least one.

`buildPageArgs` in `src/prisma/adapter/calculations` turns the pagination into `skip` and `take`. A paginated read needs a total order, so the adapter ends `orderBy` with a unique column.

To add a filter, add an optional property to `<Entity>FindFilters` and a block to the builder. The port, the query, the handler's signature, and the adapter stay as they are.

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
