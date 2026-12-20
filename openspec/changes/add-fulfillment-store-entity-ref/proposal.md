# Proposal

## Why

Fulfillment will need to point at stores: a service zone, a shipping rule, or a pickup point belongs to a store. Stores are owned by the store application, in its own database, and applications never share a database or call each other in process. The [entity reference](../../../docs/architecture/backend/entity-references.md) pattern gives fulfillment a local table of store identifiers, kept in step by store's events, so later fulfillment tables can hold a foreign key to a store and lose their rows when the store is deleted.

Store publishes no events today, so the owner side comes first.

## What Changes

- The store application, `@pimiento/backend-store-application`, announces every store it creates and every store it deletes. After a store is stored it publishes `store.stores.created`, and after a store is deleted it publishes `store.stores.deleted`, both with the body `{"ids":["<store id>"]}`, to the durable topic exchange `stores.events`, with the event identifier as routing key and AMQP `subject`. A refused create or delete publishes nothing.
- Add the events contract package `@pimiento/backend-store-store-events` at `packages/backend/apps/store/store-events`, with the exchange, the addresses, the subjects, the body type, its parser, and the serializers, laid out like `@pimiento/backend-auth-user-events`.
- The store gRPC service loads `@pimiento/backend-amqp`, validates `PIMIENTO_AMQP_URL` before it listens, passes the transport to its `CqrsProvider` as a publisher, and drains and closes it on `SIGTERM` and `SIGINT`.
- The fulfillment application, `@pimiento/backend-fulfillment-application`, keeps `StoreEntityRef` and `StoreEntityRefTombstone`, with the persistence port and its Prisma adapter, the add and remove commands and their input port, and a store directory output port with a gRPC adapter that asks store's `Find` RPC which identifiers exist.
- Add the listener service `@pimiento/backend-fulfillment-amqp` at `packages/backend/services/fulfillment-amqp`. It consumes `fulfillment.stores.events` and applies both events.
- Move the gRPC host and port out of the fulfillment application's environment into the fulfillment gRPC service, as the store gRPC service does, so the listener validates only what it uses.
- Rename the misspelled `PIMIENTO_FULFULLMENT_` variable prefix to `PIMIENTO_FULFILLMENT_` in the fulfillment application and services, their `.env.example` files, `turbo.json` environments, and `knip.env`.
- The dev broker definitions add `stores.events`, a capped `dev.stores.events` queue, and the quorum queues `fulfillment.stores.events` and `fulfillment.stores.events.dead`. Prometheus scrapes the listener on port 9470.

## Capabilities

### New Capabilities

- `store-events`: Announce created and deleted stores on the `stores.events` topic exchange.
- `store-entity-ref`: Keep fulfillment's references to stores in step with store's events, and resolve a store through the store service.

### Modified Capabilities

- None. Store creation and deletion keep every rule and result in `store`. Publishing is added after them.

## Impact

- `@pimiento/backend-store-application`: events, output port, CQRS adapter, and binding in `StoreContainerModule`; the create and delete handlers call the port.
- New package `@pimiento/backend-store-store-events`.
- `@pimiento/backend-store-grcp`: AMQP publisher, `PIMIENTO_AMQP_URL`, `stop()` on signals.
- `@pimiento/backend-fulfillment-application`: Prisma models and migration `20261220130000_add_store_entity_refs`, `storeEntityRefs` and `storeDirectory` features, `PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS` for the directory. The application environment keeps only `PIMIENTO_FULFILLMENT_DATABASE_URL`.
- `@pimiento/backend-fulfillment-grcp`: its own gRPC environment feature.
- New service `@pimiento/backend-fulfillment-amqp`.
- `packages/backend/tools/docker`: broker definitions and Prometheus target.
- Docs: `AGENTS.md`, `docs/setup.md`, `docs/architecture/instances.md`, `docs/architecture/backend/cqrs.md`, `index.md`, `metrics.md`, and `entity-references.md`.
- No fulfillment table points at a store yet, no gRPC contract change, and no HTTP route. The first fulfillment write that points at a store loads the directory and resolves the store before it writes.
