# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes.

## 1. HTTP

- [ ] 1.1 Replace `storeId` with `store` in the `Cart` schema, and ask the store service for the stores of a page and for the store of a creation before it. Verify with `pnpm --filter @pimiento/backend-http run build` and `pnpm --filter @pimiento/backend-http-service exec vitest run src/carts`, covering an unknown store that creates nothing, a page that asks once for its stores, an empty page that asks for none, and a cart whose store is gone. Update `http.md`.
- [ ] 1.2 Read the store in its new place in the end-to-end suite, and check its name. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 2. Sign-in

- [ ] 2.1 Add the `next` path to `/login`, `/session-ended`, `signIn`, and `runWithSessionToken`. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/users src/sessions src/app`, covering a path, an absolute address, `//`, a backslash, and none. Document it in `sessions.md`.

## 3. Cart

- [ ] 3.1 Add the `carts` feature with its API calls and `addToCart`. Verify with `exec vitest run src/carts`, covering each branch of the design, a creation that finds a cart already open, and a timeout.
- [ ] 3.2 Add the button, the quantity, and the question about the country to the product page. Verify with `exec vitest run src/productDetails src/carts`.
- [ ] 3.3 Keep the pending item in its cookie, and add it in `signIn`. Verify with `exec vitest run src/carts src/users`, covering a cookie that is not valid, an item that is refused, a cart that cannot be read, and that the cookie is gone after each of them.
- [ ] 3.4 Add the cart page with its forms and the link in the header. Verify with `exec vitest run src/carts src/common`, covering each issue, an empty cart, two stores, and a change of the country with a shipping address, without one, and without the confirmation.
- [ ] 3.5 Verify in a browser: add an item signed out, sign in, see it, change its quantity, change the country with and without a shipping address, delete it, and see what a deleted variant shows.
- [ ] 3.6 Document the page and the cookie in `docs/architecture/frontend/index.md`. Verify by reading the diff against the code.

## 4. Checks

- [ ] 4.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [ ] 4.2 Run `pnpm exec openspec validate add-cart-pages --strict`. It passes.
