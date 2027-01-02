# Product search

Shoppers search the published products of every store, or of one store, through the [HTTP service](./http.md#published-product-search). The answers come from an Elasticsearch index, not from PostgreSQL. The product application owns both: PostgreSQL holds the products, and the index is a read model built from them, which can always be rebuilt.

```mermaid
flowchart LR
  http[HTTP service]
  grpc[product gRPC service]
  amqp[product listener service]
  broker{{products.events}}
  db[(PostgreSQL)]
  index[(Elasticsearch)]
  price[price gRPC service]

  http -- IndexedProductService --> grpc
  grpc -- searches --> index
  grpc -- writes products --> db
  grpc -- created, updated, deleted --> broker
  broker --> amqp
  amqp -- reads products --> db
  amqp -- reads prices --> price
  amqp -- writes --> index
```

The index only finds products. The page of a product reads [published products](./http.md#published-products) from PostgreSQL instead, because the index holds no variants, options, or images, and follows a change a moment later. Both use `findLowestPrices`, in the `prices` folder of the product application, so a search and the page never disagree about the lowest price.

## Events

The product application publishes `product.products.created`, `product.products.updated`, and `product.products.deleted` to the topic exchange `products.events`, through `ProductEventOutputPort`, after the change is committed. The body is `{"ids":["<id>", ...]}`, and the contract package is `@pimiento/backend-product-events`, as [events across processes](./cqrs.md#events-across-processes) describes.

Creating, changing, or deleting a variant, its prices included, is an update of its product. The prices live in another service, so a change can fail half way, with the prices changed and the variant not. The update is published then too, and the index follows whatever was left. A deleted store takes its products with it, so the listener service publishes their deletion too.

## Keeping the index in step

`@pimiento/backend-product-amqp` consumes the queue `product.products.events`. It handles the three events the same way, with `IndexedProductSynchronizationInputPort.synchronizeMany(ids)`. An event only says which products to look at. The handler reads their current state and makes the index match it:

- A published product is written with its lowest price in each currency, which it asks the price gRPC service for.
- A draft, or a product that no longer exists, is deleted from the index.

Events may arrive late, twice, or out of order, on any instance. Each write carries a version, the PostgreSQL clock read before the product was read, and Elasticsearch refuses a write older than the one it holds. When PostgreSQL, the price service, or Elasticsearch fails, the handler throws and the listener releases the message. A quorum queue redelivers a released message at once and without a limit, so the policy `product-index-delayed-retry` of the broker definitions makes `product.products.events` wait 5 seconds before each redelivery. Give the queue the same policy in every environment. A released message never reaches the dead letter queue: a product Elasticsearch refuses is retried, and logged with the reason, until the cause is fixed.

A search shows a change shortly after it is made, not at once. Publishing is at most once, so a hard kill can lose an event. The next change of that product, or a rebuild, repairs the index.

### Rebuilding the index

Rebuild the index when it is new and there are products already, or when it may have missed events:

```bash
pnpm --filter @pimiento/backend-product-amqp run index:rebuild
```

It writes every published product and then deletes what it did not write. It is safe while the services run.

The name of the index has a version, in `productIndex.ts`. Change the name when the mappings change, deploy, and rebuild.

## Searching

`IndexedProductFindQuery` is the one find query, with `text`, `storeIds`, `lowestPrice`, and `ids` as filters, and `sort` and `pagination` beside them. The port, the input port, and `IndexedProductService` read it with `findMany` and `findOne`, like any [persistence port](./hexagonal.md#persistence-ports).

- **Typos**: every word matches with the fuzziness `AUTO`: no edits up to 2 characters, 1 edit from 3 to 5, and 2 edits from 6. Swapping two neighbouring letters is 1 edit. Accents, case, and a possessive `'s` do not count, and the last word may be unfinished. An unfinished word matches by its exact start, while the words before it may have typos.
- **Match**: a product matches when it has every word of a text of one or two words, or three quarters of the words of a longer one, in its title and description together.
- **Score**: the title has a boost of 10 and the description of 2.
- **Price**: a filter or a sort by price names a currency and uses the lowest price of the product in it. A filter leaves out the products without one, and a sort puts them last.

When Elasticsearch does not answer, a search fails with `UNAVAILABLE` and the reason `PRODUCT_INDEX_UNAVAILABLE`, and the HTTP service answers 503. Nothing else depends on the index, so stores keep managing their products.

Both product services read its address from `PIMIENTO_PRODUCT_ELASTICSEARCH_URL`.
