# Tasks

## 1. Store events contract

- [x] 1.1 Add `@pimiento/backend-store-store-events` at `packages/backend/apps/store/store-events`, scaffolded from `@pimiento/backend-auth-user-events`, with `STORES_EVENTS_EXCHANGE`, the created and deleted subjects and addresses, `StoresEventBody`, `parseStoresEventBody`, and `storesEventsSerializers`. Colocate specs for the parser (valid, split, empty, missing `ids`, extra property, non-string entry, array, non-JSON, non-UTF-8, value body) and the serializers. Verify with `pnpm --filter @pimiento/backend-store-store-events exec vitest run`.

## 2. Store publishes

- [x] 2.1 Add `StoresCreatedEvent`, `StoresDeletedEvent`, `StoreEventOutputPort`, `StoreEventCqrsAdapter`, and a `RecordingAmqpTransportProvider` fixture to the store application. Bind the adapter in `StoreContainerModule`. Colocate specs for the event routes and JSON body, the adapter sends, and a `CreateStoreCommand` reaching the recording transport. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores`.
- [x] 2.2 Call `publishCreated` in `CreateStoreCommandHandler` and `publishDeleted` in `DeleteStoreCommandHandler` after persistence resolves. Extend both specs: an invalid input and a persistence rejection never publish, a stored change publishes once after persistence, and a publish rejection propagates. Verify with `pnpm --filter @pimiento/backend-store-application exec vitest run src/stores/application/handlers`.
- [x] 2.3 Load the AMQP library in the store gRPC service with `storesEventsSerializers`, validate `PIMIENTO_AMQP_URL` before listening, return `stop()`, and call it on `SIGTERM` and `SIGINT`. Add the variable to `turbo.json` and `.env.example`. Extend the container and server specs. Verify with `pnpm --filter @pimiento/backend-store-grcp exec vitest run`.

## 3. Fulfillment reference

- [x] 3.1 Move the gRPC host and port into `FulfillmentGrpcEnvContainerModule` of the fulfillment gRPC service and leave the application environment with the database URL. Verify with `pnpm --filter @pimiento/backend-fulfillment-application exec vitest run src/env` and `pnpm --filter @pimiento/backend-fulfillment-grcp exec vitest run`.
- [x] 3.2 Add `StoreEntityRef` and `StoreEntityRefTombstone` with migration `20261220130000_add_store_entity_refs`, the `storeEntityRefs` feature, `StoreEntityRefPersistenceUnavailableError`, and `isPrismaUnavailableError`. Colocate unit specs and an integration spec racing `add` against `remove`. Verify with `pnpm --filter @pimiento/backend-fulfillment-application exec vitest run src/storeEntityRefs`, and with `PIMIENTO_FULFILLMENT_DATABASE_URL` set after `pnpm --filter @pimiento/backend-fulfillment-application run db:migrate`, `pnpm --filter @pimiento/backend-fulfillment-application run test:integration`.
- [x] 3.3 Add the `storeDirectory` feature with `PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS`. Colocate specs for the adapter (found ids, deadline, `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `INVALID_ARGUMENT`), the error, the environment service, and the container module. Verify with `pnpm --filter @pimiento/backend-fulfillment-application exec vitest run src/storeDirectory`.

## 4. Listener service

- [x] 4.1 Add `@pimiento/backend-fulfillment-amqp` at `packages/backend/services/fulfillment-amqp`, scaffolded from `@pimiento/backend-store-amqp`, with metrics on port 9470. Verify with `pnpm --filter @pimiento/backend-fulfillment-amqp exec vitest run`.

## 5. Broker, metrics, and docs

- [x] 5.1 Add `stores.events`, `dev.stores.events`, `fulfillment.stores.events`, `fulfillment.stores.events.dead`, and their bindings to `rabbitmq/definitions.json`, and the `fulfillment-amqp` job to `prometheus.yml`. Verify with `docker compose -f packages/backend/tools/docker/compose.yaml up --wait dev-broker` and `docker exec pimiento-dev-broker rabbitmqctl list_bindings -p pimiento` listing both `fulfillment.stores.events` bindings.
- [x] 5.2 Update `AGENTS.md`, `docs/setup.md`, `docs/architecture/instances.md`, `docs/architecture/backend/cqrs.md`, `index.md`, `metrics.md`, and `entity-references.md`. Verify by reading the diff against the code.

## 6. Checks

- [x] 6.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 6.2 Run `pnpm exec openspec validate add-fulfillment-store-entity-ref --strict`. It passes.
- [ ] 6.3 Manual check with `pnpm start:dev`: create a store through the HTTP API and confirm a `StoreEntityRef` row for it in `pimiento_fulfillment`; delete it and confirm the row is gone and a `StoreEntityRefTombstone` row exists; confirm `dev.stores.events` holds both messages with bodies `{"ids":["<id>"]}`.
