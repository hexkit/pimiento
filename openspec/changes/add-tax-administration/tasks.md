# Tasks

`add-tax-class-administration` comes first. Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Tax application and gRPC

- [x] 1.1 Add `name_like` to the find filters of tax zones, taxes, and tax requirements, in the contract, the application, and the gRPC service. Verify with `exec vitest run src/taxZones src/taxes src/taxRequirements` in `@pimiento/backend-tax-application` and `@pimiento/backend-tax-grcp`.
- [x] 1.2 Add the migration with the three trigram indexes. Verify with an integration spec for each adapter, and with `EXPLAIN` using each index with `enable_seqscan` off.
- [x] 1.3 Add the optional `tax_id` to the update and deletion of tax rules. Verify with `exec vitest run src/taxRules` in both packages, covering the right tax, another tax, a malformed one, and none.

## 2. HTTP contract

- [x] 2.1 Add the schemas of tax zones, taxes, tax requirements, and tax rules, with conditions and treatments as `oneOf` with a `type`, the size limits of the design, and the nine problem codes. Verify with `pnpm --filter @pimiento/backend-http run build` and `exec vitest run`.

## 3. HTTP service

Each task adds the controller, the message builders in both directions, the parameters and responses, the `httpOperations` entries, and the reasons. It verifies with `pnpm --filter @pimiento/backend-http-service exec vitest run src/taxes src/problems`.

- [x] 3.1 Add tax zones.
- [x] 3.2 Add tax requirements.
- [x] 3.3 Add the conditions, covering each kind in both directions.
- [x] 3.4 Add taxes with their relations.
- [x] 3.5 Add tax rules under their tax, covering each treatment and formula in both directions, and the missing tax of an empty list.

## 4. End-to-end suite

- [x] 4.1 Add `tax-zones.feature`, `taxes.feature`, `tax-rules.feature`, and `tax-requirements.feature` in `features/taxes`, with access, search, use, cycle, and rank scenarios, and the refusal of a tax class in use to `tax-classes.feature`. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 5. Storefront

Each task adds the page, the API client, the Server Actions, the forms, the form readers, and the failure messages. It verifies with `pnpm --filter @pimiento/frontend-web exec vitest run src/taxes`.

- [x] 5.1 Add the layout, `TaxSectionNav`, and the move of the `Taxes` entry of `storeSections` to `taxes`.
- [x] 5.2 Add the tax zone pages with the area fields. Cover several countries, provinces, and postal codes added at once.
- [x] 5.3 Add the tax requirement pages with the step fields.
- [x] 5.4 Add the tax list and the tax page with its settings and relations, and the condition fields that relations and tax rules share.
- [x] 5.5 Add `parsePercentage` and `formatPercentage`, covering up to 6 decimals and a round trip without loss.
- [x] 5.6 Add the tax rule list with `describeTaxRule`, and the tax rule form with each treatment. Cover a round trip of every kind of condition and treatment through the form fields.
- [x] 5.7 Check in a browser, as a manager of a seeded store, that saving a seeded tax rule without changes keeps it the same. Then build a zone, a tax, and two rules from nothing.

## 6. Docs and checks

- [x] 6.1 Update `http.md`, `grpc.md`, and the frontend `index.md`. Verify by reading the diff against the code.
- [x] 6.2 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 6.3 Run `pnpm exec openspec validate add-tax-administration --strict`. It passes.
