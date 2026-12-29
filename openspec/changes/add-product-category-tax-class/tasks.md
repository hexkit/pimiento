# Tasks

`add-tax-class-administration` comes first. Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Tax publishes events

- [x] 1.1 Add `@pimiento/backend-tax-events` at `packages/backend/apps/tax/tax-events`, scaffolded from `@pimiento/backend-fulfillment-events`, with the exchange, both subjects and addresses, the body type, its parser, and the serializers. Verify with `pnpm --filter @pimiento/backend-tax-events exec vitest run`.
- [x] 1.2 Add `TaxClassesCreatedEvent`, `TaxClassesDeletedEvent`, `TaxClassEventOutputPort`, and `TaxClassEventCqrsAdapter` to the tax application. Publish from the create and delete handlers after persistence resolves. Verify with `pnpm --filter @pimiento/backend-tax-application exec vitest run src/taxClasses`, covering a refused change that publishes nothing.
- [x] 1.3 Announce the tax classes of deleted stores in `RemoveStoreEntityRefsCommandHandler`, with `TaxClassRemovalContainerModule` for the listener. Verify with `exec vitest run src/storeEntityRefs`, covering stores with and without tax classes.
- [x] 1.4 Load the AMQP transport as a publisher in `@pimiento/backend-tax-grcp`, and validate `PIMIENTO_AMQP_URL` before it listens. Give `startTaxGrpcServer` a `stop()` that drains pending sends, called on `SIGTERM` and `SIGINT`, as `@pimiento/backend-fulfillment-grcp` does. Register the serializers in `@pimiento/backend-tax-amqp`. Update `.env.example` and `turbo.json`. Verify with `exec vitest run` in both packages.
- [x] 1.5 Add `tax-classes.events`, `dev.tax-classes.events`, `product.tax-classes.events`, its dead letter queue, and the bindings to the broker definitions. Verify with `docker exec pimiento-dev-broker rabbitmqctl list_bindings -p pimiento`.

## 2. Product references tax classes

- [x] 2.1 Add `TaxClassEntityRef`, its tombstone, and `ProductCategory.tax_class_id` with `onDelete: SetNull` and an index, in one migration. Verify with `prisma validate` and `run db:migrate`.
- [x] 2.2 Add the `taxClassEntityRefs` feature. Verify with `pnpm --filter @pimiento/backend-product-application exec vitest run src/taxClassEntityRefs`, including integration specs that race an add against a remove, and that keep a category when its tax class goes away.
- [x] 2.3 Add the `taxClassDirectory` feature with `PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS` and `TaxClassReferenceResolver`. Verify with `exec vitest run src/taxClassDirectory`, covering found, missing, malformed, a tombstone, `UNAVAILABLE`, and the deadline.
- [x] 2.4 Add the two handlers for `product.tax-classes.events` to `@pimiento/backend-product-amqp`. Verify with `pnpm --filter @pimiento/backend-product-amqp exec vitest run`.

## 3. Categories and products

- [x] 3.1 Add the tax class to the category model, commands, and handlers, and map a violation of its foreign key to the tax-class-not-found failure. Verify with `exec vitest run src/productCategories`, covering unset, set, and cleared, and that only a set one calls tax.
- [x] 3.2 Add `EffectiveTaxClass`, `findEffectiveTaxClass`, and `EffectiveTaxClassService`. Verify with specs for every scenario of the two effective tax class requirements, and that a page of any size reads categories at most twice.
- [x] 3.3 Add `ClassifiedProductCategory` and `ClassifiedProduct`, and answer them from the two find query handlers and input ports. Verify with `exec vitest run src/productCategories src/products`, covering that removals and other commands never call the service.
- [x] 3.4 Add the fields and the two reasons to `@pimiento/backend-product-grpc`, and map them in the category and product services and the error filter of `@pimiento/backend-product-grcp`. Load the directory there, and add its variable to `.env.example` and `turbo.json`. Verify with `pnpm --filter @pimiento/backend-product-grcp exec vitest run`.

## 4. HTTP

- [x] 4.1 Add the category and product fields to `@pimiento/backend-http`, and read and answer them in the two controllers, with the two reasons. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/products src/problems`.
- [x] 4.2 Add scenarios to the product features: set, clear, a tax class of another store, inheritance by a subcategory and a product, and the deletion of a tax class. The last one polls until the category answers `null`, as `waitForProductShippingProfileRemoval` does. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 5. Storefront

- [x] 5.1 Add the tax class to the category form, its Server Actions, and the category list, with the failure message and the two deletion prompts. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/products src/taxes`.
- [x] 5.2 Show the effective tax class on the product page. Verify with `exec vitest run src/products`.
- [x] 5.3 Check in a browser that a manager sets a tax class on a category, sees on a subcategory and a product where it is inherited from, and deletes it.

## 6. Seeder, docs, and checks

- [ ] 6.1 Create the tax setup before the catalog, and give the categories of the design their tax class. Verify with `pnpm --filter @pimiento/backend-seed exec vitest run`, where `seedStores.spec.ts` checks that every named tax class exists, and with one run against `pnpm start:dev`.
- [x] 6.2 Update `AGENTS.md`, `docs/setup.md`, `entity-references.md`, `cqrs.md`, `grpc.md`, `http.md`, the backend and frontend `index.md`, and the seeder docs. Verify by reading the diff against the code.
- [x] 6.3 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 6.4 Run `pnpm exec openspec validate add-product-category-tax-class --strict`. It passes.
