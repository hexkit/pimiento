# Tasks

## 1. ISO 3166 library

- [x] 1.1 Add `@pimiento/backend-iso-3166` at `packages/backend/libraries/iso-3166`, scaffolded from `@pimiento/backend-common`, with the country and subdivision codes now copied in price, fulfillment, and product, and the checks `isIso3166CountryCode` and `isIso3166SubdivisionCode`. Import it in the three applications and delete their copies. Colocate specs for an assigned, an unassigned, and a lowercase code, and a subdivision of another country. Verify with `pnpm --filter @pimiento/backend-iso-3166 exec vitest run`, and the unit tests of the three applications.

## 2. Contract

- [x] 2.1 Add `@pimiento/backend-tax-grpc` at `packages/backend/apps/tax/tax-grpc`, scaffolded from `@pimiento/backend-product-grpc`, with the files of `contracts/` under `proto/`. Export every message, client, and service definition, `TaxErrorReason`, and `taxErrorDomain` from `index.ts`. Colocate a spec that encodes and decodes a `CalculateTaxesRequest` and a `CalculateTaxesResponse` with every `oneof` case, and one for the error domain. Verify with `pnpm --filter @pimiento/backend-tax-grpc run build` and `pnpm --filter @pimiento/backend-tax-grpc exec vitest run`.

## 3. Application package

- [x] 3.1 Add `@pimiento/backend-tax-application` at `packages/backend/apps/tax/application`, scaffolded from `@pimiento/backend-price-application`, with the `env`, `prisma`, and `uuid` features and `.env.example`. Add `pimiento_tax` to `docs/setup.md` and the variable to `knip.env`. Verify with `pnpm --filter @pimiento/backend-tax-application run build` and `exec vitest run src/env`.
- [x] 3.2 Add the Prisma models of `design.md`: the store reference and its tombstone, tax classes, tax zones with areas, taxes with relations, tax rules, tax requirements, and the join tables with restricting foreign keys. Every table cascades from the store. Verify with `pnpm --filter @pimiento/backend-tax-application exec prisma validate` and `run db:migrate` against the database of `start:integration`.
- [x] 3.3 Add the `storeEntityRefs` and `storeDirectory` features as in the price application. Colocate unit specs, and an integration spec that races an add against a remove. Verify with `exec vitest run src/storeEntityRefs src/storeDirectory`.

## 4. Store configuration

Each task adds the domain model, commands, find query, handlers, ports, the Prisma adapter with its `WhereInput` builder, fixtures, and the container module. It colocates unit specs for every input and failure of its spec, and an integration spec for the adapter.

- [x] 4.1 Add `taxClasses` for the `tax-class` spec. Verify with `exec vitest run src/taxClasses`.
- [x] 4.2 Add `taxZones` for the `tax-zone` spec, with `isAddressInTaxZone`, which answers inside, outside, or the undecided fields. Verify with `exec vitest run src/taxZones`, covering country, province, city, the three forms of postal code, exclusions, and each undecided field.
- [x] 4.3 Add `taxRequirements` for the `tax-requirement` spec. Verify with `exec vitest run src/taxRequirements`.
- [x] 4.4 Add `taxes` with their relations for the `tax` spec, with `sortTaxesByRelation`, and the advisory lock on the store for writes that change relations. Verify with `exec vitest run src/taxes`, including an integration spec where two concurrent writes each add half of a cycle and exactly one is stored.
- [x] 4.5 Add `taxRules` for the `tax-rule` spec, with the zod schemas of the stored conditions and treatment. Verify with `exec vitest run src/taxRules`, covering each kind of condition and formula, the scope mismatches, and a used rank.

## 5. Calculation

- [x] 5.1 Add an exact fraction, the four rounding modes, and the largest remainder allocation to `taxCalculations/domain`. Verify with `exec vitest run src/taxCalculations/domain`, covering ties, zero weights, and parts that add up to the total.
- [x] 5.2 Add the determination: places from the supply, conditions that hold, do not hold, or are unknown, the first tax rule that matches, and `REPLACES`. Verify with specs for each scenario of "Ask only for what matters", "Missing inputs", and "Places of a line".
- [x] 5.3 Add the calculation of a line: every formula, the relations, and amounts that include tax, solved by segments. Verify with specs for the [hard cases](design.md#hard-cases), and a sweep of amounts that include tax where the gross amount never changes.
- [x] 5.4 Add shipping that follows the items, and the fee for an order. Verify with specs for mixed goods, free items, an undecided item, and an order with only a download.
- [x] 5.5 Add the options: a branch for each unknown, merged when the result is the same, with the limit of 32. Verify with specs for the example in `design.md`, and one where each option equals the line that is settled with its assumptions.
- [x] 5.6 Add the totals and the rounding by order. Verify with specs for both rounding levels, with and without tax included, and for an open order without totals.
- [x] 5.7 Add `TaxSchedulePersistenceOutputPort` and its Prisma adapter, `CalculateTaxesQuery`, its handler, and `TaxCalculationInputPort`, with the validation of the order. Verify with `exec vitest run src/taxSchedules src/taxCalculations`, including an integration spec that calculates the example in `design.md` from stored records.

## 6. gRPC service

- [x] 6.1 Add `@pimiento/backend-tax-grcp` at `packages/backend/services/tax-grcp`, scaffolded from `@pimiento/backend-price-grcp`, with the six services, the mappers, and `TaxGrpcErrorFilter`, on port 50056 and metrics port 9474. Verify with `pnpm --filter @pimiento/backend-tax-grcp exec vitest run`, covering each reason of the enum and a `Calculate` call through a real client.
- [x] 6.2 Add the service to `start:dev`, `turbo.json`, `prometheus.yml`, `docs/architecture/backend/grpc.md`, `metrics.md`, `docs/setup.md`, and `AGENTS.md`. Verify by starting it with `start:dev` and calculating an order with a gRPC client.

## 7. Listener

- [x] 7.1 Add `@pimiento/backend-tax-amqp` at `packages/backend/services/tax-amqp`, scaffolded from `@pimiento/backend-price-amqp`, with metrics port 9475. Add `tax.stores.events`, `tax.stores.events.dead`, and their bindings to the broker definitions, the Prometheus target, and `entity-references.md` and `AGENTS.md`. Verify with `pnpm --filter @pimiento/backend-tax-amqp exec vitest run`, and with `docker exec pimiento-dev-broker rabbitmqctl list_bindings -p pimiento` listing both bindings.

## 8. Checks

- [x] 8.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root, with `start:integration` running. Both pass.
- [x] 8.2 With `pnpm start:dev`, create a store with the taxes of the example in `design.md`, calculate it without and with the answer, and compare the totals with the ones there. Delete the store, and confirm that its tax records are gone.
