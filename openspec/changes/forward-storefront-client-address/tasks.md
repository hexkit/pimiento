# Tasks

## 1. HTTP service

- [x] 1.1 Add `forwardingSecrets` to `HttpEnvironment`, read from the comma-separated `PIMIENTO_HTTP_FORWARDING_SECRETS`: at most two entries, each at least 32 visible ASCII characters other than a comma. Add `HttpEnvironmentFixtures.withForwardingSecrets`. The builder spec covers two secrets with spaces and an empty entry, no variable, three secrets, a short secret and a second secret with a space. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/env`.
- [x] 1.2 Add `isForwardingSecret` with a spec for the same secret, another secret of the same length, a prefix and an empty candidate.
- [x] 1.3 Accept a forwarded client address in `buildClientAddressMiddleware` as `design.md` describes. The middleware spec covers an IPv4 address with the current secret and an IPv6 address with the previous one, no secret, another secret, a value that is not an IP address, and no configured secrets. `buildHttpHonoApp.spec.ts` covers one forwarded request through the whole app. Verify with `pnpm --filter @pimiento/backend-http-service exec vitest run src/http`.
- [x] 1.4 Add the variable to `.env.example`, `turbo.json` and the container's environment variable list.

## 2. Storefront

- [x] 2.1 Add `httpApiForwarding` to `WebEnvironment` with the validation in `design.md`, including a secret without commas, and `WebEnvironmentFixtures.withHttpApiForwarding`. Verify with the `buildWebEnvironment` spec.
- [x] 2.2 Add `resolveShopperAddress`, `buildHttpApiForwardingHeaders` and `ShopperAddressUnknownError`, let `postToHttpApi` take extra headers, and send them from `signInWithPassword`. Add the `(auth)` error boundary. Verify with `pnpm --filter @pimiento/frontend-web run test`.

## 3. Verification

- [x] 3.1 With the same secret in both services and one trusted hop in the storefront, sign in from a browser on another address than the storefront's. Redis has a `signInByClientAddress` key for the SHA-256 of the browser's address, and none for the storefront's.
- [x] 3.2 Update `docs/architecture/backend/http.md`, `docs/architecture/frontend/sessions.md` and `docs/architecture/frontend/index.md`.
