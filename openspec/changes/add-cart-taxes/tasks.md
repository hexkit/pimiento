# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Price and fulfillment

- [x] 1.1 Add `prices_include_tax` to `PriceRegion`, required with the default `true`, and to its commands, contract, and service. Verify with `run db:migrate` on a database with price regions, `pnpm --filter @pimiento/backend-price-application exec vitest run src/priceRegions`, and `pnpm --filter @pimiento/backend-price-grcp exec vitest run`, covering a creation that leaves it unset.
- [x] 1.2 Add `stock_location_id` to the shipping option that the fulfillment application and its contract answer. Verify with `pnpm --filter @pimiento/backend-fulfillment-application exec vitest run src/shippingOptions`, with an integration spec that changes the stock location of a fulfillment set.
- [x] 1.3 Match the subdivisions of a tax zone and of two places by what they contain. Verify with `pnpm --filter @pimiento/backend-tax-application exec vitest run src/taxZones src/taxCalculations`, covering each row of the table of the design, the scenarios of `tax-zone`, and the ones of `add-tax` that still hold.

## 2. Cart application

- [x] 2.1 Add the migration of the design. It fails when there is a completed cart. Verify with `run db:migrate` on a database with open carts and on one with a completed cart.
- [x] 2.2 Add the `taxes` feature with its output port and the adapter over `TaxCalculationServiceClient`. Verify with `pnpm --filter @pimiento/backend-cart-application exec vitest run src/taxes`, covering the request for one and for two shipping methods, each row of the failure table, requirements that show up in the second answer, and a deadline that passes between two calls.
- [x] 2.3 Add `applyTaxes`, and calculate the carts that are ready in `CartFindQueryHandler`. Verify with specs for each scenario of `cart-tax` and for the total, covering that a cart with an issue makes no call, a field that is missing in each of the four places, and that a fee of the whole order is in the total.
- [x] 2.4 Compare the total in the completion, and store the lines, the date, and the origins. Verify with specs for each scenario of `cart-completion`, including an integration spec that reads a completed cart back without calling the tax service.
- [x] 2.5 Add the fields, both issues, and the reason to `@pimiento/backend-cart-grpc`, and serve them in `@pimiento/backend-cart-grcp` with `PIMIENTO_CART_TAX_GRPC_ADDRESS`. Verify with `exec vitest run` in both, and list the variable in `.env.example` and `turbo.json`.

## 3. HTTP, seeder, and storefront

- [x] 3.1 Add the taxes of a cart and `pricesIncludeTax` to `@pimiento/backend-http` and to the HTTP service. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/carts src/prices`. Update `http.md`.
- [x] 3.2 Set `pricesIncludeTax` in the seeded price regions. Verify with `pnpm --filter @pimiento/backend-seed exec vitest run` and one run against `pnpm start:dev`.
- [x] 3.3 Add the field to the price region forms and the list. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/priceRegions`.
- [x] 3.4 Show the taxes and the total in the review. Verify with `exec vitest run src/checkout`, then in a browser with a seeded store and an address in Madrid and one in the Canary Islands.
- [x] 3.5 Add scenarios to the end-to-end suite: prices with taxes, prices without them, two rates, a reduced rate that needs a proof, a store without taxes, a region with taxes of its own, an address without the postal code that decides, and taxes that cannot be calculated. Verify with `pnpm test:e2e` against `pnpm start:dev`.
- [x] 3.6 Update `AGENTS.md` and `docs/architecture/backend/index.md` with the call from cart to tax. Verify by reading the diff against the code.

## 4. Checks

- [x] 4.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 4.2 Run `pnpm exec openspec validate add-cart-taxes --strict`. It passes.
