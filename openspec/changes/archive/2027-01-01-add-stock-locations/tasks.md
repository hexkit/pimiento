# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Fulfillment application

- [x] 1.1 Add `StockLocation` and the required `stock_location_id` of `FulfillmentSet` to the Prisma schema, with the composite foreign key and the indexes, in one migration. Verify with `pnpm --filter @pimiento/backend-fulfillment-application run db:migrate` on a database with fulfillment sets and on one without.
- [x] 1.2 Add the `stockLocations` feature: domain model and validation, commands, find query, handlers, ports, Prisma adapter, filter builder, and container module. Verify with `pnpm --filter @pimiento/backend-fulfillment-application exec vitest run src/stockLocations`, including integration specs for the name filter, a deletion in use, and the deletion of a store that has both stock locations and fulfillment sets.
- [x] 1.3 Add the stock location to the fulfillment set model, creation, and filters, and add `UpdateFulfillmentSetCommand`. Verify with `exec vitest run src/fulfillmentSets`, including integration specs that race a creation against the deletion of its stock location, and that tell a deleted stock location from a deleted store.

## 2. gRPC

- [x] 2.1 Add `stock_location.proto`, `FulfillmentSetService.Update`, the new fields and filter, and the three reasons to `@pimiento/backend-fulfillment-grpc`. Verify with `pnpm --filter @pimiento/backend-fulfillment-grpc run build`.
- [x] 2.2 Serve them in `@pimiento/backend-fulfillment-grcp`, and map the errors in `FulfillmentGrpcErrorFilter`. Verify with `pnpm --filter @pimiento/backend-fulfillment-grcp exec vitest run`. Update the service list in `AGENTS.md` and `grpc.md`, and what goes away with a store in `entity-references.md`.

## 3. HTTP

- [x] 3.1 Add the schemas, the changed fulfillment set schemas, and the two problem codes to `@pimiento/backend-http`. Verify with `pnpm --filter @pimiento/backend-http run build` and `exec vitest run`.
- [x] 3.2 Add `StockLocationHttpController`, the fulfillment set update, the entries of `httpOperations`, and the reasons. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/fulfillment src/problems src/http`. Document the operations and codes in `http.md`.
- [x] 3.3 Give every fulfillment set of the end-to-end suite a stock location, and add `features/fulfillment/stock-locations.feature` with creation, update, deletion, one in use, one of another store, and access. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 4. Storefront and seeder

- [x] 4.1 Add the stock location page, its Server Actions, and its entry in the store sections. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/fulfillment src/stores`. Update `docs/architecture/frontend/index.md`.
- [x] 4.2 Add the stock location to the fulfillment set creation form and page, with the message for a store without any. Verify with `exec vitest run src/fulfillment`, then in a browser: create a stock location, use it in a fulfillment set, change it, and see its deletion refused.
- [x] 4.3 Create a stock location for each seeded store before its fulfillment sets, and delete them after. Verify with `pnpm --filter @pimiento/backend-seed exec vitest run` and one run against `pnpm start:dev`. Update the seeder docs.

## 5. Checks

- [x] 5.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 5.2 Run `pnpm exec openspec validate add-stock-locations --strict`. It passes.
