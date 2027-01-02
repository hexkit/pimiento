# End-to-end tests

`@pimiento/backend-e2e` is the end-to-end suite of the backend. It is a backend tool, like the docker dev dependencies next to it, and it ships no code to any service.

The suite treats the public HTTP API as the whole system. A scenario does what a client of `@pimiento/backend-http-service` can do: it sends HTTP requests and reads the mail the platform sends. It never reads a database or Redis, and never loads an application package. When the HTTP service answers, every service behind it took part: the gRPC services, the event listeners, PostgreSQL, Redis, RabbitMQ, Elasticsearch, and the mail server.

The public API never creates an admin, so one step reaches past it: a `Given` that needs an admin creates the user through the internal auth gRPC service, then verifies its email and signs it in through the HTTP API like any shopper. Nothing else calls a gRPC service, and no outcome is ever checked through one.

```mermaid
flowchart LR
  suite[E2E suite]
  http[HTTP service]
  grpc[gRPC services]
  stores[(PostgreSQL, Redis, Elasticsearch)]
  maildev[MailDev]

  suite -- HTTP requests --> http
  http -- gRPC --> grpc
  grpc --> stores
  grpc -- SMTP --> maildev
  suite -- reads the inbox --> maildev
  suite -. creates admins .-> grpc
```

Scenarios are [Cucumber](https://github.com/cucumber/cucumber-js) features written in Gherkin. The [architecture](./architecture.md) describes how a step reaches the system, and [writing scenarios](./writing-scenarios.md) describes how to add one.

## Coverage

| Feature | File |
| --- | --- |
| Sign up with email and password, and verify the email | `features/users/sign-up.feature` |
| Sign in with email and password, read the account, and sign out | `features/users/sign-in.feature` |
| Reset the password | `features/users/reset-password.feature` |
| Search users by identifier as an admin; refuse user search to members and anonymous shoppers | `features/users/search-users.feature` |
| Delete a user as an admin, never your own account; refuse it to members and anonymous shoppers | `features/users/delete-user.feature` |
| Add, list, and remove store managers as an admin, drop a deleted user from the managers; refuse it to members and anonymous shoppers | `features/stores/store-managers.feature` |
| List stores as an admin, or only the managed ones as a store manager; refuse it to members who manage no store and anonymous shoppers | `features/stores/list-stores.feature` |
| Create and delete fulfillment sets, service zones, and geo zones as an admin or a manager of the store, at most 50 geo zones at a time, with ISO 3166 country and subdivision codes; search fulfillment sets and service zones by at least 3 characters of the name; refuse it to members and to managers of another store | `features/fulfillment/fulfillment-sets.feature` |
| Create, change, delete, list, and search stock locations as an admin or a manager of the store, with ISO 3166 country and subdivision codes; keep one that a fulfillment set uses, and give a fulfillment set another one; refuse it to members and to managers of another store | `features/fulfillment/stock-locations.feature` |
| Create, rename, delete, list, and search shipping profiles as an admin or a manager of the store; refuse it, reads included, to members and to managers of another store | `features/fulfillment/shipping-profiles.feature` |
| Create, change, delete, and list the shipping options of a shipping profile, with their prices, as an admin or a manager of the store; delete the prices with the option or its profile; refuse it to managers of another store | `features/fulfillment/shipping-options.feature` |
| Create, rename, delete, and list currencies as an admin; list them as a store manager; refuse the rest to managers, and everything to members and anonymous shoppers | `features/currencies/currencies.feature` |
| Create, change, delete, and list the price regions of a store, each with a name, a currency, its countries, and whether its prices include taxes, as an admin or a manager of the store; keep a currency a price region uses; keep a country in one price region per store; delete the price regions with their store; refuse it to managers of another store and anonymous shoppers | `features/priceRegions/price-regions.feature` |
| Read the countries a store sells in, each with its currency, without an account; refuse an unknown store | `features/priceRegions/store-countries.feature` |
| Create, change, publish, delete, list, and search the products of a store, each with a unique handle, as an admin or a manager of the store; classify them under the categories, tags, and types of the store; drop a deleted shipping profile from its products; refuse it to managers of another store and anonymous shoppers | `features/products/products.feature` |
| Search the published products of every store, or of one, without an account: forgive typos, put title matches first, sort and filter by price, and follow every change, publication, and deletion of a product, and the deletion of its store | `features/products/published-product-search.feature` |
| Read a published product without an account: the name of its store, whether it can be sent, and its variants with their prices; find no draft, and refuse an unknown store | `features/products/published-products.feature` |
| Create, change, delete, and list the variants of a product, with their prices, as an admin or a manager of the store; need one value of every option of the product, never the same values twice; delete the prices with the variant, its product, or its store; refuse it to managers of another store | `features/products/product-variants.feature` |
| Create, change, delete, list, and search the product options of a store, shared by its products or exclusive to one, as an admin or a manager of the store; keep an option, or a value, that a product uses; refuse it to managers of another store | `features/products/product-options.feature` |
| Create, rename, move, delete, list, and search the product categories of a store as an admin or a manager of the store; keep a category that has children; refuse it to managers of another store | `features/products/product-categories.feature` |
| Create, rename, delete, list, and search the product tags and the product types of a store, each value once per store, as an admin or a manager of the store; refuse it to managers of another store | `features/products/product-tags-and-types.feature` |
| Create, rename, delete, list, and search the tax classes of a store, each name once per store, as an admin or a manager of the store; refuse it to managers of another store and anonymous shoppers | `features/taxes/tax-classes.feature` |
| Create, rename, delete, list, and search the tax zones of a store, with included and excluded areas; refuse the deletion of one in use | `features/taxes/tax-zones.feature` |
| Create, change, delete, list, and search the taxes of a store and their relations; refuse cycles and the deletion of a tax another one depends on | `features/taxes/taxes.feature` |
| Create, change, delete, and list the tax rules of a tax by rank, each rank once per tax | `features/taxes/tax-rules.feature` |
| Create, change, delete, list, and search the tax requirements of a store and their steps; refuse the deletion of one in use | `features/taxes/tax-requirements.feature` |
| Create a cart in a store for a country it serves, one open cart per store and user, read it with the name of its store, list and move it, and lose it with its store; never read, change, or complete the cart of another user | `features/carts/carts.feature` |
| Add product variants to a cart, at the prices of its country only, change and remove them, follow their price, and see the issue of one that was deleted or is no longer published; refuse what the store does not sell, price, or ship | `features/carts/cart-items.feature` |
| Give a cart a shipping address in its country, list and choose the shipping options that reach it, and see the issue of one that no longer fits | `features/carts/cart-shipping.feature` |
| Give a ready cart the taxes of its store for its address, in its prices or on top of them, at each rate, and the total to pay; give no reduced rate that needs a proof; see the issue of an address without the postal code that decides, and of taxes that cannot be calculated | `features/carts/cart-taxes.feature` |
| Delete a store, with its managers, as an admin or a manager of that store; refuse it to other members and anonymous shoppers | `features/stores/delete-store.feature` |

## Running the suite

The suite needs the system running with the docker dev dependencies, so mail reaches MailDev instead of a real inbox.

1. Copy `.env.example` to `.env` in this package.
2. Leave `PIMIENTO_E2E_HTTP_FORWARDING_SECRET` empty to run against a system whose [attempt limits](../../../../../docs/architecture/backend/http.md#attempt-limits) are off, as the auth service's `.env.example` leaves them. Where limits are on, set it to a secret listed in `PIMIENTO_HTTP_FORWARDING_SECRETS` of the HTTP service, so each scenario counts under its own client address, as [isolation](./architecture.md#isolation) explains. Generate one with `openssl rand -base64 36`, which gives 48 characters.
3. Start the system from the repository root with `pnpm start:dev`.
4. Run the suite from the repository root:

```bash
pnpm test:e2e
```

`test:e2e` builds this package first, then runs `cucumber-js` with `.env` loaded by dotenvx. Before the first scenario, the suite checks that the HTTP API, the auth gRPC service, and MailDev answer, and stops with a message naming the one that does not.

The suite can run against any environment that exposes the HTTP API, the auth gRPC service, and a MailDev inbox. It leaves accounts, admins, and stores behind, so never point it at production.

## Environment

The environment is validated with a zod schema in `src/env` and parsed with `parseEnvironment` from `@pimiento/backend-env`.

| Variable | Meaning |
| --- | --- |
| `PIMIENTO_E2E_AUTH_GRPC_ADDRESS` | Address of the internal auth gRPC service, such as `127.0.0.1:50053`. The suite creates admin users there. |
| `PIMIENTO_E2E_HTTP_API_URL` | Origin of the HTTP service, such as `http://127.0.0.1:20021`. |
| `PIMIENTO_E2E_HTTP_FORWARDING_SECRET` | Optional. A forwarding secret the HTTP service accepts: at least 32 visible ASCII characters other than a comma. When set, every request names the scenario's client address with it. When unset or blank, requests carry neither forwarding header. |
| `PIMIENTO_E2E_MAILDEV_URL` | Origin of the MailDev web API, such as `http://127.0.0.1:1080`. |

## Unit tests

The support code under `src` has colocated `*.spec.ts` files, run by `pnpm test` like any other package. Steps, hooks, and the world are exercised by the suite itself and have no unit tests.
