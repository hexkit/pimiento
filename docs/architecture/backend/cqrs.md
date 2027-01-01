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

An entity has one find query, `<Entity>FindQuery`, with one handler that answers an array. There is no search, list, or find-by-id query beside it. Its `filters` property holds the conditions an entity must meet, and everything else, such as `pagination`, sits beside `filters`. [Persistence ports](./hexagonal.md#persistence-ports) describes the rule.

```ts
@Query({
  identifier: 'fulfillment.serviceZone.find',
})
export class ServiceZoneFindQuery {
  public readonly filters: ServiceZoneFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ServiceZoneFindQuery, 'filters'> &
      Partial<ServiceZoneFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
```

The handler implements `CqrsQueryHandler<ServiceZoneFindQuery, ServiceZone[]>`. It refuses an invalid query, normalizes the filters, answers `[]` when no identifier is left to look for, and returns the port result:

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
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);

    if (ids?.length === 0) {
      return [];
    }

    return this.#serviceZonePersistenceOutputPort.findMany(
      new ServiceZoneFindQuery({
        filters: { ...query.filters, ids },
        pagination: query.pagination,
      }),
    );
  }
}
```

Bind the query handler the same way as a command handler. The input port sends the query through the query bus. `ServiceZoneManagementInputPort.findMany` sends `ServiceZoneFindQuery`.

A use case that reads inside a parent sends the find query of the parent first. `ServiceZoneManagementInputPort.findInFulfillmentSet` sends `FulfillmentSetFindQuery` with the set and store identifiers, fails with `FulfillmentSetNotFoundError` when it answers nothing, then sends `ServiceZoneFindQuery` with the set among its filters. It needs no query of its own.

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

An application announces a fact to other processes with an event. Auth announces every user it stores with an `auth.users.created` message and every user it deletes with an `auth.users.deleted` message. Both bodies are `{"ids":["<id>", ...]}`.

The handler that stored or deleted the users calls an output port, `UserEventOutputPort.publishCreated` or `publishDeleted`, after the persistence call resolves. The delete handler announces only the identifiers its own `DELETE ... RETURNING id` removed, and nothing when it removed none. A handler never sends on a bus, and a refused create publishes nothing. `UserEventCqrsAdapter` implements the port: it sends `UsersCreatedEvent`, an `@Event` class, on the process event bus. The event bus hands the event to its transport and returns without waiting, so a broker failure never fails the create.

The event declares where it goes. The `transports` of an `@Event` or `@Command` are where the message is sent, and the `transports` of its handlers are where it is received from. `UsersCreatedEvent` declares one `Amqp1Dot0TransportDeclaration` for the address `/exchanges/users.events/auth.users.created` and the connection `amqpConnectionIdentifier`, `UsersDeletedEvent` the same with `auth.users.deleted`, and auth declares no handler for them. Store publishes `StoresCreatedEvent` and `StoresDeletedEvent` to `/exchanges/stores.events/store.stores.created` and `/exchanges/stores.events/store.stores.deleted` the same way, and fulfillment publishes `ShippingProfilesCreatedEvent` and `ShippingProfilesDeletedEvent` to `/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.created` and `/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.deleted`. Tax publishes `TaxClassesCreatedEvent` and `TaxClassesDeletedEvent` to `/exchanges/tax-classes.events/tax.tax-classes.created` and `/exchanges/tax-classes.events/tax.tax-classes.deleted`. Product publishes `ProductsCreatedEvent`, `ProductsUpdatedEvent`, and `ProductsDeletedEvent` to `/exchanges/products.events/product.products.created`, `/exchanges/products.events/product.products.updated`, and `/exchanges/products.events/product.products.deleted`. A message declaration never makes a transport receive, and a service that only publishes runs the transport with listeners disabled anyway.

A deletion that cascades announces the rows it takes with it. The shipping profiles of a store go away when the fulfillment listener service removes the store reference, so `RemoveStoreEntityRefsCommandHandler` reads their identifiers before the removal and publishes them after it. Fulfillment therefore publishes from both its gRPC service and its listener service. Both load `ShippingProfileRemovalContainerModule`, which binds `ShippingProfileEventOutputPort`, and both pass the serializers of `@pimiento/backend-fulfillment-events` to `AmqpContainerModule`. Tax does the same for the tax classes of a store, with `TaxClassRemovalContainerModule` and `@pimiento/backend-tax-events`, and product for the products of a store, with `ProductRemovalContainerModule` and `@pimiento/backend-product-events`.

The service owns the connection. It loads the container modules of `@pimiento/backend-amqp` and passes the transport provider bound to `amqpTransportProviderIdentifier` to its `CqrsProvider`. The application imports only `amqpConnectionIdentifier` from the library. With `@inversifyjs/framework-cqrs-amqp` 0.4.0, `CqrsProvider.provide` waits for the first connection: a service that cannot reach its broker at start-up fails to start. After the first connection opens, the transport reconnects on its own.

Delivery is at most once. The transport retries a send that certainly did not reach the broker (a released message, a lost connection, or a timeout before the message left the process) for up to 10 attempts within one minute. It never retries a send that may have reached the broker, so no message is published twice. A message it gives up on is logged without its body. On `SIGTERM` or `SIGINT` the service stops accepting calls, finishes the calls in flight, and drains pending sends for up to 10 seconds before it closes the connection. A hard kill loses pending messages.

### One topic exchange per entity

Both user events go to the durable topic exchange `users.events`, with the event identifier as the routing key. A consumer binds one queue per consuming application with the keys it reads, so new event types never need a new exchange. The routing key does not reach an AMQP 1.0 consumer reliably, so every message also carries its identifier as `properties.subject`. The framework's JSON serializer sets no subject, so the publishing service passes `AmqpContainerModule` a serializer per address, built with `buildSubjectJsonSerializer(subject)` from `@pimiento/backend-amqp`.

The addresses, the subjects, the body type, its parser, and the serializers live in an events contract package, `@pimiento/backend-auth-user-events` for users, `@pimiento/backend-store-store-events` for stores, `@pimiento/backend-fulfillment-events` for shipping profiles, `@pimiento/backend-tax-events` for tax classes, and `@pimiento/backend-product-events` for products, like a gRPC contract package: the owner publishes with it, and consumers read with it, without importing each other's application.

### Consuming events

A consuming application has a listener service, such as `@pimiento/backend-store-amqp`, `@pimiento/backend-fulfillment-amqp`, `@pimiento/backend-price-amqp`, `@pimiento/backend-product-amqp`, `@pimiento/backend-tax-amqp`, or `@pimiento/backend-cart-amqp`, a driving service like a gRPC service. It loads the application's container modules and `AmqpContainerModule` with `listenersEnabled: true` and `handlerErrorOutcome: 'release'`, and declares its handlers in its own adapter layer. Each handler is an `@EventHandler` of the listener's own `@Event` class (not the publisher's), with an `Amqp1Dot0TransportDeclaration` on its queue, such as `/queues/store.users.events` or `/queues/fulfillment.stores.events`, and implements `Amqp1Dot0MessageHandler`:

- `deserialize` returns `undefined` for another subject or a body `parseUsersEventBody` refuses. Several handlers share one queue this way.
- `handle` calls an input port of the application, such as `UserEntityRefInputPort.removeMany`.

An application may consume its own events, to do outside of the request what a caller need not wait for. The product listener service consumes `products.events` to keep the [product search](./product-search.md) index in step.

A message every handler declines is rejected and the queue dead-letters it, to `store.users.events.dead` for the store, `fulfillment.stores.events.dead` for fulfillment, `price.stores.events.dead` for price, `tax.stores.events.dead` for tax, and `product.stores.events.dead`, `product.shipping-profiles.events.dead`, `product.tax-classes.events.dead`, and `product.products.events.dead` for product, which consumes one queue per exchange. A handler that throws, which only happens when the database, or another service it needs, fails, releases the message, and the broker redelivers it. It does so at once unless a policy of the queue delays it, as the one of [product search](./product-search.md#keeping-the-index-in-step) does. Every listener instance competes on the same queue, so handlers must not depend on order, as [entity references](./entity-references.md#order-does-not-matter) describes. On `SIGTERM` or `SIGINT` the listener unbinds its container, which drains in-flight messages for up to 10 seconds; unsettled messages are redelivered.

### Topology

The exchange is not declared from code: AMQP 1.0 has no declare frame, and the topology belongs to the broker definitions. The dev broker loads its definitions from `packages/backend/tools/docker/rabbitmq/definitions.json`.
