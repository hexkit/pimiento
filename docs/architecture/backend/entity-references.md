# Entity references

An application often needs to point at an entity another application owns: a store manager is a user, an order belongs to a customer. Applications never share a database and never call each other in process, so the owner's table is out of reach. An entity reference is a local table of the identifiers the owner has announced, so the referencing application can keep foreign keys, cascade deletes, and join on its own data without owning the entity.

The store application's `UserEntityRef` is the first one. The fulfillment, price, and tax applications each keep a `StoreEntityRef`, applied from store's `stores.events` by `@pimiento/backend-fulfillment-amqp`, `@pimiento/backend-price-amqp`, and `@pimiento/backend-tax-amqp`: stock locations, fulfillment sets, and shipping profiles go away with their store, and so do price regions, and tax classes, zones, requirements, taxes, and tax rules. The product application keeps a `StoreEntityRef`, a `ShippingProfileEntityRef`, and a `TaxClassEntityRef`, applied from `stores.events`, fulfillment's `shipping-profiles.events`, and tax's `tax-classes.events` by `@pimiento/backend-product-amqp`. The cart application keeps a `StoreEntityRef` and a `UserEntityRef`, applied from `stores.events` and `users.events` by `@pimiento/backend-cart-amqp`: a cart goes away with its store and with its user. This document describes the pattern generically. `<Entity>` stands for the referenced entity (`User`), `<entities>` for its plural in lowercase (`users`), `<owner>` for the owning application (`auth`), and `<app>` for the referencing application (`store`).

## When to use it

Use an entity reference when rows of your application must not outlive an entity owned elsewhere, or must point at one that exists. The reference gives your schema a foreign key target, and the owner's deletions reach your data through `ON DELETE CASCADE`.

Do not use it to copy the entity's data. A reference holds the identifier and the time it was recorded, nothing else. When you need the entity's fields (a user's email, a product's name), call the owner's gRPC service. A copied field is a second source of truth that drifts.

### Entities only you write

An entity another application stores, but that only your application creates, changes, and deletes, needs no reference and no events: nobody else can make it disappear. Keep its identifier in a plain column and call the owner's gRPC service through an output port whenever your entity changes.

The price set of a shipping option is the example. The price application stores it, and only the fulfillment application writes it:

- Creating a shipping option creates its price set first, then the option. When the option cannot be stored, the fulfillment application deletes the price set again.
- Updating the prices of a shipping option replaces the prices of the same price set.
- Deleting a shipping option deletes its price set. A shipping option also goes away with its shipping profile, its service zone, its fulfillment set, or its store, so each of those deletions deletes the price sets of the shipping options it takes with it. The fulfillment listener service handles deleted stores, so it needs `PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS` too.

The price set of a product variant is the second example. The product application creates, updates, and deletes it with its variant in the same way. A variant also goes away with its product or its store, so the product listener service, which handles deleted stores, needs the address of the price gRPC service too.

Two processes share no transaction. A price set can be left without a shipping option or a variant when a creation times out after the price service stored it, or when the compensating deletion fails. Such a price set is unreachable, but it keeps its currencies [in use](./http.md#currency-operations).

### Rows that must notice a deletion

A reference deletes the rows that point at it, or clears their pointer. Some rows must do neither: they have to stay, and say that what they point at is gone. Keep the identifier in a plain column, with no reference and no foreign key, and ask the owner's gRPC service whenever the answer matters.

The item of a cart is the example. It points at a product variant, and a cart cannot be completed while one of its product variants does not exist:

- With a cascade, the item would leave the cart without a word, and the user would pay for less than they chose.
- With a cleared pointer, nobody could tell which product variant it was.
- A reference can be stale, as [guarantees and limits](#guarantees-and-limits) says, so a lost event would let the cart be completed.

So `CartItem.product_variant_id` is a plain column. Every read of an open cart asks the product service for the variants, and an item whose variant is not in the answer has the issue `PRODUCT_VARIANT_NOT_FOUND`. The item keeps the title it was added with, to say what is gone. The shipping option of a shipping method works the same way. The price is one more read for each cart, and a cart that cannot be read while the product service is down.

## The pieces

```mermaid
flowchart LR
  ownerGrpc[Owner gRPC service]
  exchange[(Owner events topic exchange)]
  queue[(Referencing application queue)]
  listener[AMQP listener service]
  appGrpc[Referencing gRPC service]
  refs[(EntityRef table)]
  tombstones[(EntityRefTombstone table)]
  dependents[(Dependent tables)]

  ownerGrpc -- created / deleted --> exchange
  exchange -- bound by routing key --> queue
  queue --> listener
  listener --> refs
  listener --> tombstones
  appGrpc -- resolve --> refs
  appGrpc -. missing: FindMany by ids .-> ownerGrpc
  dependents -- foreign key, cascade --> refs
```

### The owner publishes created and deleted events

The owner publishes one event when it stores entities and one when it deletes them, as [events across processes](./cqrs.md#events-across-processes) describes. Both go to one durable topic exchange named `<entities>.events`:

| Event | Routing key and `subject` | Body |
| --- | --- | --- |
| created | `<owner>.<entities>.created` | `{"ids":["<id>"]}` |
| deleted | `<owner>.<entities>.deleted` | `{"ids":["<id>", ...]}`, every identifier one delete removed |

The routing key and the AMQP `subject` property are both the event's CQRS identifier. The routing key lets each consumer bind only the events it handles, so a new kind of event on the exchange never reaches a queue that cannot read it. The `subject` tells events apart once they share a queue. Each `@Event` declares its own address, `/exchanges/<entities>.events/<routing key>`. The addresses, the subjects, and a body parser live in the owner's events contract package, such as `@pimiento/backend-auth-user-events`, the same way a gRPC contract package holds the protobuf contract and its client. The owner and every consumer import that package, and never each other's application.

An event is published only after the change it announces is committed. An entity that goes away with a parent is announced too: fulfillment publishes the deletion of the shipping profiles that go away with their store, and tax that of the tax classes. The owner publishes at most once: a message the transport gives up on is lost, as [delivery](./cqrs.md#events-across-processes) describes.

### The referencing application keeps two tables

```prisma
model UserEntityRef {
  id             String         @id @db.Uuid
  created_at     DateTime       @default(now())
  store_managers StoreManager[]
}

model UserEntityRefTombstone {
  id         String   @id @db.Uuid
  deleted_at DateTime @default(now())
}
```

- `<Entity>EntityRef` holds one row per referenced entity: its identifier, the owner's, and when this application recorded it. Dependent tables declare a foreign key to it with `onDelete: Cascade`, unless the row [outlives its reference](#a-dependent-row-that-outlives-its-reference).
- `<Entity>EntityRefTombstone` holds the identifiers the owner deleted. A tombstone is never removed. It is what makes every write [order-independent](#order-does-not-matter): an identifier with a tombstone is never referenced again. Owners generate UUIDs and never reuse one, so a tombstone can never block a new entity.

Dependent tables point at the reference, never at the tombstone, and the reference lists each of them as the other side of the relation, as Prisma requires:

```prisma
model StoreManager {
  store_id   String        @db.Uuid
  user_id    String        @db.Uuid
  created_at DateTime      @default(now())
  store      Store         @relation(fields: [store_id], references: [id], onDelete: Cascade)
  user       UserEntityRef @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@id([store_id, user_id])
}
```

The application reaches both tables through one output port, `<Entity>EntityRefPersistenceOutputPort`:

- `findMany({ filters: { ids } })` returns the identifiers that have a reference, and `findOne` the first of them or `null`, like every [persistence port](./hexagonal.md#persistence-ports).
- `add(ids)` records a reference for each identifier without a tombstone, keeps an existing one unchanged, and returns the identifiers that have a reference afterwards.
- `remove(ids)` records a tombstone for each identifier and deletes its reference, and with it every dependent row that cascades.

### A listener service applies the events

Each referencing application has one AMQP listener service, `@pimiento/backend-<app>-amqp` under `packages/backend/services/<app>-amqp`, beside its gRPC service. It is a driving service: it loads the application's container modules and calls an input port, `<Entity>EntityRefInputPort`, which sends `Add<Entity>EntityRefsCommand` or `Remove<Entity>EntityRefsCommand`. It loads `@pimiento/backend-amqp` with listeners enabled.

For each referenced entity it consumes one queue, `<app>.<entities>.events`, bound to the exchange with the routing keys of the created and the deleted event, and nothing else. Two `@EventHandler` classes in the service's adapter layer declare that queue's address, `/queues/<app>.<entities>.events`. Each one's `deserialize` reads the `subject` and returns `undefined` for the other event, and parses the body with the contract package's parser. Each one's `handle` calls the input port.

The transport settles a message after its handler resolves, so a message is applied at least once: handlers are idempotent. A handler that fails because the database is unavailable releases the message for redelivery. A message no handler reads (an unknown subject, or a body the parser refuses) is rejected and dead-lettered to `<app>.<entities>.events.dead`, where a developer can inspect and replay it.

The listener runs as many instances as any other service, all consuming the same queue.

### The application resolves a reference before it writes

A write that needs a reference, such as making a user a store manager, resolves the identifier first:

1. `findOne({ filters: { ids: [id] } })`. A reference exists: go to step 4.
2. Ask the owner's gRPC service, through an output port the application declares (`UserDirectoryOutputPort`), which of the identifiers exist. The owner does not have it: fail with the missing-entity failure.
3. `add([id])`. The result lacks the identifier, because a tombstone appeared since step 2: fail with the missing-entity failure.
4. Write the dependent row. A foreign key violation on the reference means the entity was deleted since step 1 or step 3: fail with the missing-entity failure.

Step 2 covers a created event the listener has not applied yet, or one the owner never published. A read never resolves: it reads the dependent rows, whose references exist by construction.

The owner is asked through its gRPC contract client, with `callGrpcUnary` and a deadline, as [applications, libraries, and services](./index.md#applications-libraries-and-services) describes. When the owner cannot be reached or does not answer in time, the write fails with an unavailable failure and changes nothing. It never assumes the entity exists.

```mermaid
sequenceDiagram
  participant Handler as Command handler
  participant Refs as EntityRef port
  participant Owner as Owner gRPC
  participant Dependent as Dependent port

  Handler->>Refs: findOne(ids: [id])
  alt no reference
    Handler->>Owner: FindMany(ids: [id])
    alt owner has no such entity
      Owner-->>Handler: empty
      Handler-->>Handler: missing-entity failure
    else owner has it
      Handler->>Refs: add([id])
      Note over Refs: skipped when a tombstone exists
    end
  end
  Handler->>Dependent: write row
  Note over Dependent: foreign key violation means deleted meanwhile
```

### A reference that must belong to the same parent

A reference holds only the identifier, so it cannot answer whose entity it is. The shipping profile of a product must belong to the store of the product, and `ShippingProfileEntityRef` does not know the store. A write that names a shipping profile therefore always asks the owner, even when the reference exists:

1. Ask the fulfillment gRPC service, `FindMany` with the shipping profile in `ids` and the product's store in `store_ids`. It answers nothing: fail with the missing-entity failure.
2. `add([id])`. The result lacks the identifier: fail with the missing-entity failure.
3. Write the product. A foreign key violation on the reference: fail with the missing-entity failure.

The tax class of a product category follows the same steps, with the tax gRPC service as the owner.

### A dependent row that outlives its reference

`onDelete: Cascade` is for rows that mean nothing without the referenced entity. A product must survive the deletion of its shipping profile, so its foreign key is nullable and declares `onDelete: SetNull`: applying the deleted event leaves the product without a shipping profile. The product's foreign key to its store still cascades. A product category outlives its tax class in the same way.

## Order does not matter

The listener runs many instances on one queue, and redeliveries happen after a lost connection or a released message, so a deleted event can be applied before the created event of the same entity. The resolve flow also races the listener: it can learn that an entity exists just before the owner deletes it, and add the reference after the deleted event was applied. A single queue does not prevent either case.

Tombstones and one lock per identifier make the result independent of order:

- `add` and `remove` each run in one transaction that first takes `pg_advisory_xact_lock` on the identifier, so two writes for one identifier never interleave.
- `remove` inserts the tombstone, then deletes the reference.
- `add` inserts the reference only when no tombstone exists, with `ON CONFLICT DO NOTHING`.

Whatever the order of created events, deleted events, redeliveries, and resolves, an identifier with a tombstone ends with no reference and no dependent rows. The lock lives in PostgreSQL, never in process memory, as [running many instances](../instances.md) requires.

## Guarantees and limits

- **A reference never outlives an applied delete.** Once the deleted event is applied, the reference and its dependent rows are gone and cannot come back.
- **A created event is an optimization.** The resolve flow adds any reference the listener has not, so a lost or late created event only costs one gRPC call.
- **A lost deleted event leaves a stale reference.** The owner publishes at most once, so a delete it fails to announce leaves the reference and its dependent rows in place. A stale reference must never grant anything: authorization always goes through the owner (a deleted user's access tokens stop working in auth, whatever the store holds). When stale rows matter, add a reconciliation job that sends the referenced identifiers to the owner's `FindMany` in batches and removes those it does not return, through the same `remove`.
- **The owner is the authority.** A reference says the owner once had the entity. Read the entity's fields from the owner.

## Adding a reference

1. In the owner: publish the created and deleted events to `<entities>.events` with the routing keys and subjects above, add their addresses, subjects, and body parser to its events contract package, and let its gRPC `FindMany` filter by many identifiers.
2. In the broker definitions: bind `<app>.<entities>.events` to the exchange with both routing keys, with a dead-letter queue.
3. In the referencing application: add `<Entity>EntityRef` and `<Entity>EntityRefTombstone`, the persistence port and its Prisma adapter, the add and remove commands and their input port, and a directory output port with a gRPC adapter for the owner.
4. Add or extend the `<app>-amqp` listener service with the two handlers.
5. Point dependent tables at the reference with `onDelete: Cascade`, or `onDelete: SetNull` when the row [outlives its reference](#a-dependent-row-that-outlives-its-reference), and resolve the identifier before each write that needs it.
