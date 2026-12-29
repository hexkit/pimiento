# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes. Integration specs need `pnpm --filter @pimiento/backend-docker run start:integration`.

## 1. Find by name

- [x] 1.1 Add `name_like` to `TaxClassFindFilters` in the contract, the application model, `isValidFindQuery`, the handler, the `WhereInput` builder, and `TaxClassGrpcService`. Verify with `pnpm --filter @pimiento/backend-tax-application exec vitest run src/taxClasses src/finds` and `pnpm --filter @pimiento/backend-tax-grcp exec vitest run src/taxClasses`.
- [x] 1.2 Add the migration with the extensions and `TaxClass_store_id_name_trgm_idx`. Verify with an integration spec for case, wildcards, and another store, and with `EXPLAIN` using the index with `enable_seqscan` off.

## 2. HTTP

- [x] 2.1 Add the tax class schemas, the `taxes` tag, and the three problem codes to `@pimiento/backend-http`. Verify with `pnpm --filter @pimiento/backend-http run build` and `exec vitest run`.
- [x] 2.2 Add the `taxes` feature with `TaxClassHttpController`, the entries of `httpOperations`, and the reason table of `tax.tax.v1`. Add `PIMIENTO_HTTP_TAX_GRPC_ADDRESS` to the environment schema, `.env.example`, and `turbo.json`. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run`, covering each operation, code, and the guard.
- [x] 2.3 Add `features/taxes/tax-classes.feature` with creation, renaming, deletion, search, a used name, and access. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 3. Storefront

- [x] 3.1 Move `ProductPanel` and `ProductEditDisclosure` to `common/components` as `Panel` and `EditDisclosure`. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/products src/common`.
- [x] 3.2 Add the `taxes` feature, the `Taxes` store section, the page at `/admin/stores/[storeId]/taxes/classes`, and the new codes to `readProblemCode`. Verify with `exec vitest run src/taxes src/stores src/http`.
- [x] 3.3 Check in a browser that a store manager creates, finds, renames, and deletes a tax class, and that a seeded tax class in use is refused with its reason.

## 4. Docs and checks

- [x] 4.1 Update `AGENTS.md`, `http.md`, the frontend `index.md`, and the end-to-end docs. Verify by reading the diff against the code.
- [x] 4.2 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 4.3 Run `pnpm exec openspec validate add-tax-class-administration --strict`. It passes.
