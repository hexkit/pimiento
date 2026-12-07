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

A port is an interface the application owns, plus a `ServiceIdentifier` symbol. Handlers inject the symbol. The container binds that symbol to an adapter.

Today the ports in this repository are output ports. An output port is how the application calls outward: persistence, another service, or any driven dependency. `ServiceZonePersistenceOutputPort` is the persistence output port for service zones.

```ts
export const serviceZonePersistenceOutputPortIdentifier: ServiceIdentifier<ServiceZonePersistenceOutputPort> =
  Symbol.for('fulfillment.ServiceZonePersistenceOutputPort');

export interface ServiceZonePersistenceOutputPort {
  createMany(command: CreateManyServiceZoneCommand): Promise<void>;
  findMany(query: ServiceZoneFindQuery): Promise<ServiceZone[]>;
}
```

Input ports come later. An input port is how an outside actor drives a use case: an HTTP adapter, a message adapter, or a test driver calls into the application. When that arrives, put the interface under `application/ports` and name it `InputPort`. The driving adapter depends on the input port. The application fulfills it, usually by sending a command or query. Keep both kinds of ports. A feature can have an input port and an output port at the same time.

Port methods speak in domain and application types. Prisma types stay inside the Prisma adapter.

## Adapters

An adapter is `@injectable()` and `implements` the port. `ServiceZonePersistencePrismaAdapter` implements `ServiceZonePersistenceOutputPort`. The Prisma client is a constructor dependency decorated with `@injectPrismaClient` from `@inversifyjs/prisma`.

`createMany` writes service zones and geo zones in one `prisma.$transaction`. `findMany` builds a `ServiceZoneWhereInput` and calls `serviceZone.findMany`. Mapping between Prisma rows and `ServiceZone` happens in the adapter.

`includeGeoZones` is a `GeoZoneInclusionFilter`: a place, built from its own interfaces, at country, province, city, or zip level. Inclusion is coverage. A country geo zone for Spain covers Madrid, so a Madrid filter matches that service zone. A city geo zone covers a zip in that city. A zip geo zone covers that zip. The adapter encodes those cases in the Prisma `where` (`geoZones.some.OR`), including the broader levels that contain the requested place.

The container binds the port symbol to the adapter:

```ts
options
  .bind(serviceZonePersistenceOutputPortIdentifier)
  .to(ServiceZonePersistencePrismaAdapter)
  .inSingletonScope();
```

`@injectPrismaClient` reads `Symbol.for('@inversifyjs/prisma/PrismaClient')`. `PrismaContainerModule` binds that symbol when it is constructed with `options.factory`. The `options.value` constructor binds the `PrismaClient` class instead, so pair `@injectPrismaClient` with the factory options.

## Package exports

The package entry exports domain types, application commands and queries, and container modules. Adapters and handlers stay inside the package. Callers compose a container module. They do not construct an adapter.
