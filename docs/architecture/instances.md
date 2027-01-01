# Running many instances

Every service runs as several instances at once. An autoscaling group starts and stops them as load changes, and a load balancer spreads requests across them. Two requests from one client, even two in a row, can reach two different instances. Any instance can start or stop at any moment.

Write every service as if other copies of it run beside it, because they do.

## Shared state lives in a shared store

State that a rule depends on across requests lives in a store every instance reads and writes: PostgreSQL or Redis. That includes:

- attempt counts and rate limits;
- one-time markers, such as a consumed nonce;
- locks and leases;
- sessions, and anything else a later request reads back.

Never keep that state in process memory: not in a `Map`, a module variable, or a singleton, and not as a fallback either. A count in memory sees one instance's share of the traffic. With N instances, a limit of 10 lets 10 × N attempts through, and a restart or a scale-in resets it to zero.

## Fail closed when the shared store is down

If the store that enforces a rule cannot be read or written, refuse the operation. The HTTP service answers 503 `service-unavailable`. Do not count in memory instead, and do not skip the check: a limit or a replay check that stops working during an outage is no limit at all. Each Redis call has a timeout (`withRedisCallTimeout`), so an outage fails fast and does not hang requests.

The Redis client is created the first time a handler needs it, and it waits for its connection within that same timeout before the handler gets it. A new instance therefore answers its first request instead of refusing it while the connection opens. If Redis does not answer in time, the handler still gets the client, which keeps connecting in the background, and each call fails closed until the connection opens.

The adapter's spec covers this path: a store call that rejects and one that does not answer in time each throw the adapter's unavailable error.

## What process memory may hold

Process memory holds only things that keep each instance correct on its own:

- caches of data that any instance can fetch again, such as an OpenID provider's metadata and public keys, with a maximum age;
- one call in flight shared by concurrent requests to the same instance;
- connections to other services, such as the gRPC client channels of the HTTP service;
- configuration read at start-up;
- metrics, which Prometheus scrapes from every instance and adds up, as [metrics](backend/metrics.md#many-instances) describes;
- messages waiting to be published, such as an `auth.users.created` send waiting between retry attempts.

With N instances these cost up to N times the work of one instance. They never change an answer. The test is this: if losing the value, or having N different copies of it, could let through a request that a single instance would refuse, the value is shared state and belongs in a shared store.

## In auth

- `SelfServiceAttemptRedisAdapter` counts self-service attempts in Redis with `INCR` and `PEXPIRE NX`. When Redis fails it throws `SelfServiceAttemptStoreUnavailableError`, and the HTTP service answers 503.
- `OAuthNonceRedisAdapter` records each used nonce in Redis with `SET NX`. When Redis fails it throws `OAuthNonceStoreUnavailableError`, and the HTTP service answers 503.
- `OAuthIdTokenJoseAdapter` caches provider key sets in Redis and keeps the last one it fetched in memory. That is allowed: a key set is public data that any instance can fetch again.
- The 30 second wait between key set refetches is a claim in Redis (`SET NX PX`), not a timestamp in memory. A timestamp per instance would let a token fail on one instance and pass on another. When Redis cannot answer the claim, the refetch is refused with `OAuthKeySetRefreshStoreUnavailableError`, and the HTTP service answers 503.
- Publishing `auth.users.created` and `auth.users.deleted` does not fail closed. A published event is a notification, not state a rule depends on: refusing a sign-up because the broker is down would make the broker an availability dependency. Each instance publishes the users it creates on its own connection, and a send waiting for a retry stays in that instance's memory, where a hard kill loses it. The events of stores, shipping profiles, tax classes, and products follow the same rule.

## In store

- Store user references are written under a PostgreSQL transaction-level advisory lock per user identifier, `pg_advisory_xact_lock(hashtextextended('user-entity-ref:' || id, 0))`, taken in sorted order. A removal writes a tombstone before it deletes the reference, and an add inserts only when no tombstone exists, so a resolve racing a deleted event on another instance never leaves a reference to a deleted user. [Entity references](backend/entity-references.md#order-does-not-matter) describes the rules.
- Every store listener instance consumes the same queue, `store.users.events`, every fulfillment listener instance consumes `fulfillment.stores.events`, every price listener instance consumes `price.stores.events`, every tax listener instance consumes `tax.stores.events`, every cart listener instance consumes `cart.stores.events` and `cart.users.events`, and every product listener instance consumes `product.stores.events`, `product.shipping-profiles.events`, `product.tax-classes.events`, and `product.products.events`. The broker hands each message of a queue to one instance. Nothing about order or deduplication lives in memory: the tombstones and the lock in PostgreSQL make the handlers safe in any order and when repeated. When PostgreSQL fails, the handler throws and the message is released for redelivery.

## In cart

- A user has at most one open cart in a store because a partial unique index of PostgreSQL says so, not because a handler checks first. Two creations at once end in one cart and one `CartAlreadyOpenError`.
- Every change of a cart starts with an update of its row that requires it to be open and to belong to the user. That update locks the row, so the changes of one cart run one after another on any instance, and none reaches a completed cart. Its transaction ends before the deadline of the request or is rolled back, so a change that waited too long is never stored after its caller was told that it failed.
- An update of the country or the addresses, and a completion, also require the version the handler read, because they decide from what it read. When the cart changed meanwhile, they fail with `CartChangedError` and write nothing.

## In product

- Several listener instances may index the same product at once. Each write to the search index carries a version from the PostgreSQL clock, never from the clock of the instance, and Elasticsearch refuses the older one, as [product search](backend/product-search.md#keeping-the-index-in-step) describes.
