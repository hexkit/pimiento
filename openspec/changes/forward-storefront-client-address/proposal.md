# Proposal

## Why

The storefront signs shoppers in from its own server, because it keeps the session. The HTTP API counts sign-in attempts per client address, so every storefront sign-in is counted under the storefront server's address. All shoppers share one limit of 50 sign-ins per 15 minutes, and one attacker can use it up for everyone.

Trusting `X-Forwarded-For` from the storefront is not an option. Browsers call the same API directly for sessionless operations, so with more trusted proxy hops a browser could choose the address it is counted under.

## What Changes

- The HTTP API accepts a forwarded client address from a caller that proves it holds one of up to two shared forwarding secrets. Two let the secret rotate without refusing sign-ins. The caller sends `Pimiento-Client-Address` and `Pimiento-Forwarding-Secret`. The API compares the secret in constant time.
- A request that carries `Pimiento-Client-Address` without a configured secret, or whose value is not an IP address, is refused with 400 `invalid-request`. A misconfigured caller fails loudly instead of being counted under its own address.
- The forwarding secrets are optional configuration. Without any, no forwarded address is accepted.
- Browsers cannot send these headers: the CORS preflight still allows only `Content-Type`.
- The storefront sends the shopper's address on sign-in. It reads it from `X-Forwarded-For`, trusting the configured number of proxies in front of it, and refuses to sign in when it cannot find an address.

The HTTP service owns this change: `@pimiento/backend-http-service`. The storefront `@pimiento/frontend-web` uses it.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `user-http-api`: a forwarded client address and the forwarding secrets configuration.

## Impact

- `@pimiento/backend-http-service`: the client address middleware, `PIMIENTO_HTTP_FORWARDING_SECRETS`.
- `@pimiento/frontend-web`: `PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET`, `PIMIENTO_WEB_TRUST_PROXY_HOPS`, and the sign-in call.
- Deployments give the storefront one of the HTTP service's secrets. Local development needs neither, because the storefront and the browser share `127.0.0.1`.
