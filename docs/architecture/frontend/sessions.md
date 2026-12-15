# Sessions

The HTTP service authenticates a password and answers with the user, but it issues no token and keeps no session. The storefront server keeps the session.

## Sign-in

1. The sign-in form posts to the `signIn` Server Action. Next.js rejects a Server Action whose `Origin` does not match the host, which protects it against cross-site requests.
2. `signIn` calls `POST /v1/authentications/password` from the server, with `PIMIENTO_WEB_HTTP_API_URL` and the [shopper's address](#shopper-address).
3. On success it creates a session in Redis and sets the session cookie, then redirects to `/account`.
4. On a problem it returns the code to the form. `email-not-verified` also shows the form that sends a new confirmation link.

## Shopper address

The HTTP service counts sign-in attempts per client address. The storefront server makes the call, so it names the shopper's address in `Pimiento-Client-Address` and proves it is trusted with the shared secret in `Pimiento-Forwarding-Secret`, as [forwarded client address](../backend/http.md#forwarded-client-address) describes.

The storefront finds the address in `X-Forwarded-For`: the entry `PIMIENTO_WEB_TRUST_PROXY_HOPS` places from the right, the address the outermost trusted proxy saw. Every proxy in front of the storefront must append to that header, and the storefront must be reachable only through them. When no IP address sits at that position, the storefront refuses to sign in and logs `ShopperAddressUnknownError`, instead of being counted under its own address.

With both variables empty, the storefront sends no address and the HTTP service counts the storefront server's own address. That is right in local development, where the browser and the storefront share `127.0.0.1`, and wrong anywhere else. The hops cannot be 0: Next.js keeps an `X-Forwarded-For` the browser sends, so without a proxy that appends to it the browser would choose its own address.

## Storage

A session lives in Redis, never in process memory, because the storefront runs as [many instances](../instances.md) and any of them can serve the next request.

- The session id is 32 random bytes, base64url encoded.
- The Redis key is `web:session:` followed by the SHA-256 of the id, so a leaked Redis dump holds no usable cookie value.
- The value is the user the API returned. The session expires after 7 days (`SET … EX`), and so does the cookie.
- The cookie is `pimiento_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production.

Each Redis call has a 250 ms timeout. The client is created on first use and keeps reconnecting in the background, like the auth application's client. Process memory holds that client and nothing else.

## Fail closed

When Redis cannot be read or written, the storefront refuses instead of guessing:

- Sign-in answers `service-unavailable` and sets no cookie.
- Sign-out answers `service-unavailable` and keeps the cookie, so the shopper knows the session is still alive and can try again.
- The account page throws `SessionStoreUnavailableError`, and its error boundary asks the shopper to retry.

The header only checks whether the cookie exists, so the landing page renders while Redis is down. It grants nothing: the account page still checks the session in Redis.

## Account page

`/account` reads the session with `getCurrentSession()`. With no cookie, or a cookie Redis does not know, it redirects to `/login`. The page shows the user from the session, offers a password reset mail to the session email, and signs out.

The password reset mail and the reset itself are sessionless, so the browser calls the API for both. The mail links to `/reset-password?token=…`, the address `PIMIENTO_AUTH_PASSWORD_RESET_URL` sets in the HTTP service. Email verification works the same way with `/verify-email?token=…`.

## Open issues

- **A password reset does not end other sessions.** The reset answers `204` without the user id, so the storefront cannot find that user's sessions. Sessions still expire after 7 days.
- **The session holds a snapshot of the user.** It does not change when the user confirms the email in another tab. The HTTP API has no operation that reads the current user yet.
