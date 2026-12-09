# Proposal

## Why

Fulfillment needs a record of where an operation can serve. A service zone is that record: a name plus the countries, provinces, cities, and zips it covers. Callers need to create those zones, remove them, and find the zones that match an identifier or cover a location.

## What Changes

- Add service zones, and the geo zones that belong to them, to `@pimiento/backend-fulfillment-application`.
- Add create-many, delete-many, and find. A result is the service zone identifier and name. Find can restrict by identifier, by a location the zone covers, or by both.
- Add `CreateMany`, `DeleteMany`, and `Find` to the fulfillment gRPC service so a process outside the application can call the same behavior.

## Capabilities

### New Capabilities

- `service-zone`: Create, delete, and find service zones, and decide whether a service zone covers a country, province, city, or zip location.

### Modified Capabilities

- None.

## Impact

- New feature in `@pimiento/backend-fulfillment-application` (`packages/backend/apps/fulfillment/application`): domain models, commands and the find query, handlers, ports, a Prisma adapter, and a container module.
- New `ServiceZone` and `GeoZone` tables, and a Prisma migration for them.
- New `ServiceZoneService` on the fulfillment gRPC service (`packages/backend/services/fulfillment-grcp`).
