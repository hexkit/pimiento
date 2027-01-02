# Tasks

Each new module has a colocated `*.spec.ts` or `*.spec.tsx` that covers its inputs and code paths, and shared test data goes in fixture classes.

## 1. Cart application and HTTP

- [x] 1.1 Add `expected_country_code` to `AddCartItemsRequest`, its command, and the condition of the update that locks the cart, with the reason `CART_COUNTRY_CHANGED`. Verify with `pnpm --filter @pimiento/backend-cart-application exec vitest run src/carts` and `pnpm --filter @pimiento/backend-cart-grcp exec vitest run`, with specs for each scenario of `cart-item`, including an integration spec that races an addition with a change of the country.
- [x] 1.2 Take `countryCode` in `CartItemCreation`, and map the reason to `cart-country-changed`. Verify with `pnpm --filter @pimiento/backend-http run build` and `pnpm --filter @pimiento/backend-http-service exec vitest run src/carts`.
- [x] 1.3 Replace `storeId` with `store` in the `Cart` schema, and ask the store service for the stores of a page and for the store of a creation before it. Verify with `pnpm --filter @pimiento/backend-http run build` and `pnpm --filter @pimiento/backend-http-service exec vitest run src/carts`, covering an unknown store that creates nothing, a page that asks once for its stores, an empty page that asks for none, and a full page with a cart whose store is gone. Update `http.md`.
- [x] 1.4 Read the store in its new place in the end-to-end suite, check its name, and add an item for the country of the cart and for another one. Verify with `pnpm test:e2e` against `pnpm start:dev`.

## 2. Sign-in

- [x] 2.1 Add the `next` path to `/login`, `/session-ended`, `signIn`, and `runWithSessionToken`. Verify with `pnpm --filter @pimiento/frontend-web exec vitest run src/users src/sessions src/app`, covering a path, a path with a message, an absolute address, `//`, a backslash, and none, and that the pages that name none still end at the account page. Document it in `sessions.md`.

## 3. Cart

- [x] 3.1 Add the `carts` feature with its API calls and `addToCart`. Verify with `exec vitest run src/carts`, covering each branch of the design, a creation that finds a cart already open, a country that changes before the addition, a timeout, and a connection that is lost.
- [x] 3.2 Add the button, the quantity, and the question about the country to the product page. Verify with `exec vitest run src/productDetails src/carts src/common`, covering a page that still loads and a shopper who chooses another variant while an item is added.
- [x] 3.3 Keep the pending items in their cookie, claim each in Redis, add them in `signIn` or after the answer about the country, and delete them in `signOut`. Verify with `exec vitest run src/carts src/users`, covering a cookie without each of its fields and with one that is not valid, an item that is refused, a cart that cannot be read, a cart for another country with each answer, a product that is gone, a claim without an answer, an item that no longer waits, one that was added from the product page, a session that ended, two variants of one product, more items than can wait, and which items still wait afterwards. Two sign-ins with the same items at once add each once, and an item whose claim was answered too late can be added later, with a real Redis.
- [x] 3.4 Add the cart page with its forms and the link in the header. Verify with `exec vitest run src/carts src/common`, covering each issue, an empty cart, two stores, a store that is gone, and a change of the country with a shipping address, without one, and without the confirmation.
- [x] 3.5 Verify in a browser: add an item signed out, sign in, see it, do it again with a cart for another country, change its quantity, change the country with and without a shipping address, delete it, and see what a deleted variant shows.
- [x] 3.6 Document the page and the cookie in `docs/architecture/frontend/index.md`. Verify by reading the diff against the code.

## 4. Checks

- [x] 4.1 Run `pnpm run lint` and `pnpm run test:uncommitted` at the root. Both pass.
- [x] 4.2 Run `pnpm exec openspec validate add-cart-pages --strict`. It passes.
