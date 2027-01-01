# Tasks

Each new module has a colocated `*.spec.ts` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Price regions by country

- [x] 1.1 Add `country_codes` and `store_ids` to `PriceRegionCountryFindFilters` in the contract, the application model, the handler, the `WhereInput` builder, and the gRPC service. Verify with `pnpm --filter @pimiento/backend-price-application exec vitest run src/priceRegions` and `pnpm --filter @pimiento/backend-price-grcp exec vitest run`, covering an empty list and two stores with the same country.

## 2. Application foundations

- [x] 2.1 Scaffold `@pimiento/backend-cart-application` at `packages/backend/apps/cart/application` from the fulfillment application, with `env`, `prisma`, and `uuid`, and `PIMIENTO_CART_DATABASE_URL` in `.env.example`, `turbo.json`, and `knip.env`. Verify with `pnpm --filter @pimiento/backend-cart-application run build`.
- [x] 2.2 Add the Prisma schema of the design with its first migration. Verify with `run db:migrate`, and with an integration spec where two concurrent inserts of an open cart leave one, and a completed cart allows another.
- [x] 2.3 Add `storeEntityRefs`, `userEntityRefs`, `storeDirectory`, and `userDirectory`. Verify with `exec vitest run src/storeEntityRefs src/userEntityRefs src/storeDirectory src/userDirectory`, including integration specs that race an add against a removal and that delete the carts of a user.
- [x] 2.4 Add the output ports and gRPC adapters of `productCatalog`, `prices`, and `fulfillment`. Verify with `exec vitest run src/productCatalog src/prices src/fulfillment`, covering found, missing, an empty list that makes no call, `UNAVAILABLE`, a deadline that passes between two batches, and a list longer than a batch. Verify the batch sizes with a spec that encodes the largest product and product variant, with non-ASCII URLs, and stays below 4 MiB.

## 3. Carts

- [x] 3.1 Add the domain models and `resolveCart`, with the subtotals and every issue. Verify with specs for each row of the issue table, for a draft that shows only what the item kept, for each kind of address and the service zone filter it leads to, for amounts with more and fewer decimals than the currency, halves of a cent, and for amounts above the largest value.
- [x] 3.2 Add `CartPersistenceOutputPort`, its Prisma adapter, and the filter builder. Verify with integration specs for each filter, for changes to a completed cart, and for a write with an old version.
- [x] 3.3 Add the creation, the update of the country and the addresses, and `CartFindQuery`, which answers resolved carts. Verify with `exec vitest run src/carts`, covering that a completed cart makes no call, that an empty one asks only for its price region and currency, and that a page asks each service for everything of a step at once.
- [x] 3.4 Add the item commands. Verify with specs for each scenario of `cart-item`, including an integration spec with two concurrent additions of one product variant.
- [x] 3.5 Add `cartShippingOptions` and the shipping method commands. Verify with specs for each scenario of `cart-shipping-method`.
- [x] 3.6 Add the completion, which compares the expected amount and stores the currency, prices, and product details. Verify with specs for each scenario of `cart-completion`, including an integration spec that races it against an item addition.
- [x] 3.7 Match cities ignoring case and the spaces around them, postal codes ignoring case, spaces, and hyphens, and provinces inside a region, in the service zones of fulfillment, with migrations for the stored ones and the region parents that the `iso-3166` package leaves out. Verify with `exec vitest run src/serviceZones` in the fulfillment application, with an integration spec for case, spaces, a wildcard, a province of a region, the generated `normalized_zip`, and a refused city with spaces around it.
- [x] 3.8 Give every write of a cart the deadline of its handler. Verify with an integration spec that adds an item to a cart locked until after the deadline.

## 4. Services

- [x] 4.1 Add `@pimiento/backend-cart-grpc` with `CartService`, `CartShippingOptionService`, and `CartErrorReason`. Verify with `run build`.
- [x] 4.2 Add `@pimiento/backend-cart-grcp` on port 50057 with its error filter, metrics on 9476, and environment. Verify with `pnpm --filter @pimiento/backend-cart-grcp exec vitest run`, covering every reason through a real client.
- [x] 4.3 Add the two queues, their dead letter queues, and their bindings to the broker definitions, and `@pimiento/backend-cart-amqp` with metrics on 9477. Verify with `pnpm --filter @pimiento/backend-cart-amqp exec vitest run` and `docker exec pimiento-dev-broker rabbitmqctl list_bindings -p pimiento`.
- [x] 4.4 Give both services the `start` and `start:dev` scripts, which turbo runs from the root, and add them to `prometheus.yml`. Verify with `pnpm start:dev` that both targets are up at http://localhost:9090.
- [x] 4.5 Update `AGENTS.md`, `docs/setup.md`, `index.md`, `metrics.md`, `grpc.md` with the exception for the two filters of a shipping option of a cart, `cqrs.md`, `instances.md`, and `entity-references.md`, which explains why a product variant has no reference. Verify by reading the diff against the code.

## 5. HTTP

- [x] 5.1 Add the cart schemas, the `carts` tag, and the problem codes to `@pimiento/backend-http`. Verify with `pnpm --filter @pimiento/backend-http run build` and `exec vitest run`.
- [x] 5.2 Add the `carts` feature with its nine operations, the entries of `httpOperations`, the reason table, and `PIMIENTO_HTTP_CART_GRPC_ADDRESS`. Build the client with a receive limit of 16 MiB. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run`, covering that the user always comes from the access token, that a `pageSize` of 11 is refused, that an answer above 4 MiB is read, that an empty list of shipping options asks for the cart, and that no answer has a stock code.
- [x] 5.3 Forbid calling `complete` in `oxlint.config.ts`. Verify with `oxlintConfig.spec.ts`.
- [x] 5.4 Document the operations, the codes, the page size of carts, and the lint rule in `http.md`. Verify by reading the diff against the code.
- [x] 5.5 Add `features/carts` to the end-to-end suite: creation, a second open cart, a country not served, a country no longer served, items, a deleted product variant, a product back to draft, addresses, shipping options and methods, and access. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 6. Checks

- [x] 6.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 6.2 Run `pnpm exec openspec validate add-cart --strict`. It passes.
