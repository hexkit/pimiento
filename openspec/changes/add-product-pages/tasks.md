# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Price

- [ ] 1.1 Add a pagination to `PriceRegionCountryFindQuery` in the contract, the application, and the gRPC service, with the limits of the other find queries. An unset one answers every match, as today. Verify with `pnpm --filter @pimiento/backend-price-application exec vitest run src/priceRegions` and `pnpm --filter @pimiento/backend-price-grcp exec vitest run`.

## 2. Product

- [ ] 2.1 Move `findLowestPrices` where the index and the new reads both use it. Verify with `pnpm --filter @pimiento/backend-product-application exec vitest run src/indexedProducts`.
- [ ] 2.2 Add `productStatuses` to `ProductVariantFindFilters` and its builder. Verify with `exec vitest run src/productVariants`, with an integration spec that pages the variants of a store with drafts.
- [ ] 2.3 Add `PublishedProductFindQuery` and `PublishedProductVariantFindQuery` with their handlers, models, and input ports. Verify with specs for each scenario of `published-product`, and with an integration spec for a draft and for a product of another store.
- [ ] 2.4 Add both protobuf services to `@pimiento/backend-product-grpc` and serve them in `@pimiento/backend-product-grcp`. Verify with `pnpm --filter @pimiento/backend-product-grpc run build` and `pnpm --filter @pimiento/backend-product-grcp exec vitest run`. Update the service list in `AGENTS.md` and `grpc.md`.

## 3. HTTP

- [ ] 3.1 Add the schemas and the three operations to `@pimiento/backend-http`, with the `store` of a `PublishedProduct`. Verify with `pnpm --filter @pimiento/backend-http run build` and `exec vitest run`.
- [ ] 3.2 Add their controllers, the entries of `httpOperations`, and a receive limit of 16 MiB for the new clients. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run`, covering that no guard runs, the name of the store, an unknown store, that a `pageSize` of 6 products is refused and that the default is 5, and that an empty page of variants asks for the product, on the first page and on a later one, with a published product and without one. Verify the limit with a real client that reads 5 products at every limit of the product application, in characters of 4 bytes. Document them in `http.md` and `product-search.md`.
- [ ] 3.3 Add a feature to the end-to-end suite: a published product with the name of its store, a draft, its variants and prices, a page past the last variant, the countries of a store, and an unknown store, all without signing in. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 4. Storefront

- [ ] 4.1 Add the `countries` feature: the cookie, the Server Action that sets it, and the choice of a country among those of a store. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/countries`, covering a cookie with text that is not a country code.
- [ ] 4.2 Add the product page with its option groups, images, price, and the name of its store, and link the search results to it. Verify with `exec vitest run src/productDetails src/productSearch`, then in a browser: search, open a product, choose a variant, reload, and change the country.
- [ ] 4.3 Document the page and the cookie in `docs/architecture/frontend/index.md`. Verify by reading the diff against the code.

## 5. Checks

- [ ] 5.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [ ] 5.2 Run `pnpm exec openspec validate add-product-pages --strict`. It passes.
