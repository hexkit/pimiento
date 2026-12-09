# Design

## Context

See `proposal.md` for why. The requirements are `specs/service-zone/spec.md`.

`@pimiento/backend-fulfillment-application` owns the concept. A process outside the application calls it, so the fulfillment gRPC service is the driving adapter. Follow the hexagonal layout, CQRS buses, and Prisma adapter shape already used by that application.

## Goals / Non-Goals

**Goals:**

- Put service zones and their geo zones in `src/serviceZones`, split into domain, application, and adapter.
- Dispatch create and delete on the in-process command bus with `SyncTransportDeclaration`. Dispatch find on the query bus.
- Let the gRPC service call `ServiceZoneManagementInputPort` and stay off the buses.

**Non-Goals:**

- An update operation, or returning geo zones and timestamps from create and find.
- Checking country codes, province codes, cities, or zips against a gazetteer.
- A second transport or a second driving service.

## Decisions

### One feature, with geo zones as child records

Build this in `packages/backend/apps/fulfillment/application/src/serviceZones`. A geo zone exists only on a service zone, so it stays in the same feature and the same capability.

A separate geo-zone package would force every caller to keep the two in sync. The service zone is the only aggregate.

### Domain models are interfaces, and coverage is a pure function

`ServiceZone` is an interface with `id` and `name`. Geo zones are interfaces and type aliases layered from country to zip: `CountryGeoZone`, `ProvinceGeoCode`, `CityGeoZone`, and `ZipGeoZone`, discriminated by `GeoZoneType`. Inclusion filters use the same four shapes.

`geoZoneIncludes` states the coverage rule: a broader zone covers a finer location in the same country, and a finer zone leaves a broader location uncovered. Comparison is exact string equality. Domain code imports nothing from application or adapter, and it carries no Inversify, Prisma, or CQRS decorators.

Find will not call `geoZoneIncludes`. The persistence adapter encodes the same rule in the query, because the selection happens in the database. The function and the query both have to match the spec.

### The application speaks commands, one query, and an input port

Bus messages:

- `CreateManyServiceZoneCommand`, identifier `fulfillment.serviceZone.createMany`. `CreateServiceZoneCommand` and `CreateGeoZoneCommand` ride inside it as an interface and a type alias. They are not separate bus messages.
- `DeleteManyServiceZoneCommand`, identifier `fulfillment.serviceZone.deleteMany`.
- `ServiceZoneFindQuery`, identifier `fulfillment.serviceZone.find`. Omitted `ids` and `includeGeoZones` stay `undefined` so a missing value remains representable under `exactOptionalPropertyTypes`.

`CreateManyServiceZoneCommandHandler` and `DeleteManyServiceZoneCommandHandler` declare `SyncTransportDeclaration`. The work stays in process. `ServiceZoneFindQueryHandler` is a query handler. Each handler calls `ServiceZonePersistenceOutputPort` and does not import Prisma.

`ServiceZoneManagementInputPort` is what driving adapters call:

- `createMany` assigns a UUID version 4 to each service zone and each geo zone, sends the create command, and then sends a find for those identifiers. The read runs only after the command completes. The identifiers have to exist before the write, because the caller needs them to read the stored rows back.
- `deleteMany` sends the delete command.
- `find` sends the find query and passes an explicit empty identifier list through when the caller provided one.

`UuidV4Generator` uses `node:crypto` `randomUUID`.

### Persistence is one Prisma adapter

`ServiceZonePersistencePrismaAdapter` implements the output port and receives the client through `@injectPrismaClient`.

`ServiceZone` stores `id` and `name`, plus `created_at` and `updated_at`. `GeoZone` stores `type`, `country_code`, optional `province_code`, `city`, and `zip`, a required `service_zone_id`, and the same timestamps. The relation does not cascade. Create writes service zones, then geo zones, in one transaction, and skips a write when that side of the batch is empty. Delete removes geo zones for the identifiers, then the service zones, in one transaction, and skips both writes when the identifier list is empty. An identifier that matches nothing is a successful delete of nothing.

Find loads `id` and `name`. An explicit empty `ids` list becomes `id in []`. A location becomes `geoZones.some` over the geo zones that cover it: a country filter matches a country geo zone; a province filter also matches that province; a city filter also matches that city; a zip filter also matches that zip.

A database `onDelete: Cascade` would hide the geo-zone delete inside the service-zone delete. The spec requires a failed geo-zone delete to leave the service zones in place, so the adapter deletes geo zones first, inside the transaction.

### Composition stays in the feature module

`ServiceZoneContainerModule` binds each handler with `.toSelf().inSingletonScope()`, binds the input port and `UuidV4Generator` the same way, and binds `serviceZonePersistenceOutputPortIdentifier` to the Prisma adapter.

The package `index.ts` exports domain types, the commands and the query, the input port, and this module. Handlers and the Prisma adapter stay internal. Local ESM imports use a `.js` extension.

### The gRPC service is a driving adapter

`packages/backend/services/fulfillment-grcp` adds `fulfillment.service_zone.v1.ServiceZoneService` with `CreateMany`, `DeleteMany`, and `Find`. `ServiceZoneGrpcService` maps protobuf messages onto the input port. A geo zone or a location filter with no kind throws `InvalidArgumentGrpcError` and does not call the port. The messages are `Geo zone is missing a zone.` and `Geo zone inclusion filter is missing a filter.`

Protobuf repeated fields arrive as empty lists when the caller omits them. `Find` therefore drops an empty identifier list before calling the input port, so the fulfillment service treats that list as no identifier constraint. A direct find that receives an explicit empty list still matches nothing.

`ServiceZoneGrpcContainerModule` binds the service to itself in singleton scope. `buildFulfillmentGrpcContainer` loads `ServiceZoneContainerModule` with the application container, then loads the gRPC module after the command bus and query bus are bound. The listen address stays in the environment.

## Risks / Trade-offs

- [The in-memory coverage function and the query can drift] → Both are tested against the coverage scenarios in the spec. A change to the rule updates both.
- [Create can fail after the rows are stored, because the input port reads them back] → The input-port spec covers a query failure after a successful command. Callers see that read failure.
- [An empty identifier list means different things on the service and on a direct find] → The gRPC mapping drops an empty list. The input port keeps one. Each side has its own scenario.

## Migration Plan

Add `ServiceZone` and `GeoZone` to `prisma/schema.prisma` and create a Prisma migration. The application `build` script runs `prisma generate`. Deploy with the application `db:migrate` (`prisma migrate deploy`). The tables start empty, so there is no backfill. Rollback is reverting that migration before any caller depends on the tables.
