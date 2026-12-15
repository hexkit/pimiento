# Design

## Trusted channel

A shared secret, not a network rule, marks a trusted caller. The HTTP service is public and runs behind the same proxies for browsers and for the storefront, so the network path cannot tell them apart. Options considered:

- **More trusted proxy hops.** Rejected: a browser calling the API directly could then pick its counted address.
- **A separate internal listener.** Rejected for now: a second port per instance, a second set of routes and network rules, for one operation.
- **Sessions owned by the HTTP service.** The long-term shape, but a much larger change: tokens, revocation and a session API.

The HTTP service accepts up to two secrets, so a rotation never refuses a sign-in: add the new secret next to the old one, move the storefront to the new one, then remove the old one. Each secret is at least 32 visible ASCII characters other than a comma, because the variable separates them with commas. Two is enough for a rotation; a longer list would only keep stale secrets alive.

## HTTP service

The client address middleware in `src/http/adapter/hono/middlewares` takes the trusted proxy hops and the forwarding secrets from `HttpEnvironment`:

- No `Pimiento-Client-Address`: the address resolves as before.
- `Pimiento-Client-Address` with one of the configured secrets and an IP address: that address is the client address.
- Otherwise: 400 `invalid-request`, and the route is not reached.

`isForwardingSecret` hashes both values with SHA-256 and compares the digests with `timingSafeEqual`, so neither length nor content leaks through timing. The middleware compares the received value with every configured secret, without stopping at the first match.

## Storefront

`buildWebEnvironment` reads `PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET` and `PIMIENTO_WEB_TRUST_PROXY_HOPS` into `httpApiForwarding`. Both are set or neither is. The hops must be 1 through 10. With 0, the storefront would face browsers directly, and Next.js only fills `X-Forwarded-For` with the socket address when the request has none, so a browser could choose its address.

`resolveShopperAddress` takes the entry that many hops from the right of `X-Forwarded-For`: the address the outermost trusted proxy saw. `buildHttpApiForwardingHeaders` builds the two headers, or throws `ShopperAddressUnknownError` when no IP address sits at that position. `signInWithPassword` sends them. The error reaches the `(auth)` error boundary and the server log, and the sign-in is not sent.
