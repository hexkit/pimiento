# Design

## Context

The store application's `UserEntityRef` is the reference implementation of an [entity reference](../../../docs/architecture/backend/entity-references.md). This change repeats it with store as the owner and fulfillment as the referencing application, so every name follows the generic pattern: `<Entity>` is `Store`, `<entities>` is `stores`, `<owner>` is `store`, and `<app>` is `fulfillment`.

## Decisions

### Owner events

- `StoresCreatedEvent` (`store.stores.created`) and `StoresDeletedEvent` (`store.stores.deleted`) live in `stores/application/models` and declare an `Amqp1Dot0TransportDeclaration` on `/exchanges/stores.events/<subject>` with `amqpConnectionIdentifier`.
- `StoreEventOutputPort` (`store.StoreEventOutputPort`) has `publishCreated(ids)` and `publishDeleted(ids)`. `StoreEventCqrsAdapter` sends the events on the event bus.
- `CreateStoreCommandHandler` publishes after `create` resolves, and `DeleteStoreCommandHandler` after `delete` resolves. A malformed identifier, an invalid name, a name already used, or a missing store throws before publishing.
- The store gRPC service passes `storesEventsSerializers` to `AmqpContainerModule`, so every message carries its `subject`.

### Fulfillment reference

- Prisma models `StoreEntityRef` and `StoreEntityRefTombstone` with no dependent relation yet.
- `StoreEntityRefPersistenceOutputPort` (`fulfillment.StoreEntityRefPersistenceOutputPort`) with `find`, `add`, and `remove`. `StoreEntityRefPersistencePrismaAdapter` locks each identifier with `pg_advisory_xact_lock(hashtextextended('store-entity-ref:<id>', 0))` in sorted order, inserts tombstones before deleting references, and inserts references only without a tombstone. Unreachable-database errors become `StoreEntityRefPersistenceUnavailableError`.
- `AddStoreEntityRefsCommand` (`fulfillment.storeEntityRef.add`) and `RemoveStoreEntityRefsCommand` (`fulfillment.storeEntityRef.remove`) with sync handlers that keep each well-formed identifier once, in lowercase, and skip the port when none is left. `StoreEntityRefInputPort` sends them.
- `StoreDirectoryOutputPort` (`fulfillment.StoreDirectoryOutputPort`) has `findExisting(ids)`. `StoreDirectoryGrpcAdapter` calls `StoreServiceClient.find` with `callGrpcUnary` and a 5-second deadline, answers the identifiers of the stores found, and wraps any failure in `StoreDirectoryUnavailableError`. `StoreDirectoryContainerModule` builds the client from `PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS`. No service loads it until a fulfillment write resolves a store.

### Listener service

`@pimiento/backend-fulfillment-amqp` mirrors `@pimiento/backend-store-amqp`: it loads `EnvContainerModule`, `FulfillmentPrismaContainerModule`, `StoreEntityRefContainerModule`, metrics, and `AmqpContainerModule` with `listenersEnabled: true` and `handlerErrorOutcome: 'release'`. `StoresCreatedAmqpHandler` and `StoresDeletedAmqpHandler` declare `/queues/fulfillment.stores.events`, decline any other `subject` or a body `parseStoresEventBody` refuses, and call `addMany` or `removeMany`.

### Environment split

The fulfillment application's `Environment` held the gRPC host and port, so a listener could not validate it without gRPC variables. `FulfillmentGrpcEnvContainerModule` in the fulfillment gRPC service now reads `PIMIENTO_FULFILLMENT_GRPC_HOST` and `PIMIENTO_FULFILLMENT_GRPC_PORT`, like `StoreGrpcEnvContainerModule`. This change also fixes the misspelled `PIMIENTO_FULFULLMENT_` prefix of every fulfillment variable to `PIMIENTO_FULFILLMENT_`; a deployment that sets the old names must rename them.

### Broker

`stores.events` is a durable topic exchange. `fulfillment.stores.events` is a quorum queue bound with both routing keys, dead-lettering to `fulfillment.stores.events.dead`. `dev.stores.events` keeps the last 1000 messages of every key.

## Risks / Trade-offs

- Store publishes at most once, so a lost `store.stores.deleted` leaves a stale reference. No fulfillment row depends on one yet; a reconciliation job can send referenced identifiers to `Find` and remove those it does not return.
- The store gRPC service now needs the broker to start, as the auth gRPC service does.
