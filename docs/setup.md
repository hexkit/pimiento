# Setup

Welcome aboard! In this doc you will be provided with all the relevant knowledge to set up the monorepo packages.

## Requirements

A few software tools are required to set develop environment:

- NodeJS 26. (we strongly suggest using [nvm](https://github.com/nvm-sh/nvm)).
- [pnpm](https://pnpm.io/) is used as package manager, so be sure you have it globally installed.
- [Docker](https://www.docker.com/) runs local dev dependencies.

## Steps to set up the monorepo

1. Clone this repo

```
git clone https://github.com/hexkit/pimiento.git pimiento
```

2. Go to the root package

```
cd pimiento
```

3. Install dependencies

```
pnpm i
```

4. Copy each package `.env.example` to `.env` in the same folder

```
find packages -name '.env.example' -exec sh -c 'cp "$1" "$(dirname "$1")/.env"' _ {} \;
```

**Note**: If you want to remove .env files, consider the following script:

```
find packages -name '.env' -exec sh -c 'rm -f "$1"' _ {} \;
```

5. Build project

```
pnpm run build
```

6. Start the services

```
pnpm start:dev
```

`pnpm start:dev` starts dev dependencies, runs `pnpm db:migrate`, and then starts the services and the storefront. `pnpm db:migrate` runs the `db:migrate` script in every package that defines one. `pnpm start` starts the services and the storefront, without the dev dependencies. Each service reads its own `.env`, or, when it has none, its listed process variables, as [the backend environment](architecture/backend/index.md#environment) describes. The dev dependencies keep running after the services stop; `pnpm stop:dev` stops them.

Open the storefront at http://localhost:5173. The dev mail server catches every mail the services send, such as the email confirmation and password reset links: read them at http://localhost:1080. The dev broker is RabbitMQ: it listens for AMQP 1.0 on port 5672, and its management UI at http://localhost:15672 accepts the admin user `guest` with the password `guest`. The services connect as `pimiento`, which has no management access. It starts empty and loads the `pimiento` virtual host, the `users.events` topic exchange, a `dev.users.events` queue bound to every key, which keeps the last 1000 messages for inspection, the quorum queue `store.users.events` bound with `auth.users.created` and `auth.users.deleted`, which the store listener service consumes, and `store.users.events.dead`, which holds the messages no store handler accepted. It also loads the `stores.events` topic exchange, a capped `dev.stores.events` queue bound to every key, the quorum queue `fulfillment.stores.events` bound with `store.stores.created` and `store.stores.deleted`, which the fulfillment listener service consumes, the quorum queues `price.stores.events`, `product.stores.events`, and `tax.stores.events` with the same bindings, which the price, product, and tax listener services consume, and their dead letter queues, `fulfillment.stores.events.dead`, `price.stores.events.dead`, `product.stores.events.dead`, and `tax.stores.events.dead`. The cart listener service consumes `cart.stores.events` and `cart.users.events`, with the bindings of the other store and user queues, and their dead letter queues are `cart.stores.events.dead` and `cart.users.events.dead`. It also loads the `shipping-profiles.events` topic exchange, a capped `dev.shipping-profiles.events` queue bound to every key, the quorum queue `product.shipping-profiles.events` bound with `fulfillment.shipping-profiles.created` and `fulfillment.shipping-profiles.deleted`, which the product listener service consumes, and its dead letter queue, `product.shipping-profiles.events.dead`. It loads the same for tax classes: the `tax-classes.events` topic exchange, `dev.tax-classes.events`, `product.tax-classes.events` bound with `tax.tax-classes.created` and `tax.tax-classes.deleted`, and `product.tax-classes.events.dead`. For products it loads the `products.events` topic exchange, `dev.products.events`, `product.products.events` bound with `product.products.created`, `product.products.updated`, and `product.products.deleted`, which the product listener service consumes, `product.products.events.dead`, and a policy that delays the redeliveries of `product.products.events`. The broker reads its definitions when it starts, so restart it after they change. The store gRPC service resolves users through the auth gRPC service at `PIMIENTO_STORE_AUTH_GRPC_ADDRESS`, and the price and tax gRPC services resolve stores through the store gRPC service at `PIMIENTO_PRICE_STORE_GRPC_ADDRESS` and `PIMIENTO_TAX_STORE_GRPC_ADDRESS`. The product gRPC service resolves tax classes through the tax gRPC service at `PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS`. The cart gRPC service asks six others, at `PIMIENTO_CART_AUTH_GRPC_ADDRESS`, `PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS`, `PIMIENTO_CART_PRICE_GRPC_ADDRESS`, `PIMIENTO_CART_PRODUCT_GRPC_ADDRESS`, `PIMIENTO_CART_STORE_GRPC_ADDRESS`, and `PIMIENTO_CART_TAX_GRPC_ADDRESS`. The tax application keeps its data in the `pimiento_tax` database, and the cart application in `pimiento_cart`. Prometheus scrapes the metrics of every running service: query them at http://localhost:9090, as [metrics](architecture/backend/metrics.md#local-prometheus) describes.

Elasticsearch listens at http://localhost:9200 and holds the index of the [product search](architecture/backend/product-search.md). It starts empty, so run `pnpm --filter @pimiento/backend-product-amqp run index:rebuild` once when the product database already has products.

To fill the running services with development data, set `PIMIENTO_SEED_USER_PASSWORD` in `packages/backend/tools/seed/.env` and run `pnpm seed`, as the [seeder](../packages/backend/tools/seed/docs/index.md) describes.

To run the backend end-to-end suite against the running services, follow [end-to-end tests](../packages/backend/tools/e2e/docs/index.md#running-the-suite) and run `pnpm test:e2e`.

Now you're all set. Enjoy coding!
