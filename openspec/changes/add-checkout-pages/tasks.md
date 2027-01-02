# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes.

## 1. Shared fields

- [x] 1.1 Export from `@pimiento/backend-iso-3166` whether a subdivision contains others. Verify with `pnpm --filter @pimiento/backend-iso-3166 exec vitest run`, covering `ES-PV`, `ES-BI`, `GB-SCT`, and `GB-EDH`.
- [x] 1.2 Move the country and region fields, with their options, from `fulfillment` to `common`, and give the region field a list of only the subdivisions that contain no other. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/common src/fulfillment`, covering Spain, a country without subdivisions, and the countries whose parents the `iso-3166` package leaves out.

## 2. Checkout

- [x] 2.1 Add the `checkout` feature with the calculation of the open section and the page. Verify with `exec vitest run src/checkout`, covering each row of the table of the design, `?step=`, an empty cart, a cart that is not found, and a completed one.
- [x] 2.2 Add the address section: both forms, the suggested address, and its Server Action. Verify with `exec vitest run src/checkout`, covering each field, a postal code that is missing and one that does not exist, one address, two, and a list of carts that cannot be read.
- [x] 2.3 Add the delivery section and its Server Action. Verify with `exec vitest run src/checkout`, covering one group, two, one without options, a second choice that fails, and a shipping method that no item needs.
- [x] 2.4 Add the review and the link from the cart page. Verify with `exec vitest run src/checkout src/carts`, covering each issue.
- [x] 2.5 Verify in a browser with the seeded stores: enter an address, choose a delivery, change the address to one that is not covered, and read the review.
- [x] 2.6 Document the page in `docs/architecture/frontend/index.md`. Verify by reading the diff against the code.

## 3. Checks

- [x] 3.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 3.2 Run `pnpm exec openspec validate add-checkout-pages --strict`. It passes.
