# Sessions

The HTTP service authenticates a password and answers with an access token, its expiry, and the user, as [authentication](../backend/http.md#authentication) describes. It keeps no session. The storefront server keeps the session, and the token in it.

## Sign-in

1. The sign-in form posts to the `signIn` Server Action. Next.js rejects a Server Action whose `origin` does not match the host, which protects it against cross-site requests.
2. `signIn` calls `POST /v1/authentications/password` from the server, with `PIMIENTO_WEB_HTTP_API_URL` and the [shopper's address](#shopper-address).
3. On success it stores the authentication as a session in Redis and sets the session cookie. Then it adds [the items that wait for the sign-in](./index.md#choose-first-sign-in-later), if there are any, and redirects to the page that shows what became of them, or else to the [page to return to](#returning-after-the-sign-in), or else to `/account`.
4. On a problem it returns the code to the form. `email-not-verified` also shows the form that sends a new confirmation link.

## Returning after the sign-in

`/login` and `/session-ended` take the path to return to as `?next=`, and the form sends it to `signIn`. `readReturnPath` accepts it only when it starts with one `/` and resolves to the origin it is resolved against, so `https://example.com`, `//example.com` and `/\example.com` are ignored. Without that check, a link to the storefront could send a shopper who has just typed a password to another site.

A page names its address with the second argument of `runWithSessionToken`, as the cart page does, with the query it needs to show the same again. The account page and the administration name none, so signing in from them ends at `/account`.

## Shopper address

The HTTP service counts sign-in attempts per client address. The storefront server makes the call, so it names the shopper's address in `pimiento-client-address` and proves it is trusted with the shared secret in `pimiento-forwarding-secret`, as [forwarded client address](../backend/http.md#forwarded-client-address) describes.

The storefront finds the address in `x-forwarded-for`: the entry `PIMIENTO_WEB_TRUST_PROXY_HOPS` places from the right, the address the outermost trusted proxy saw. Every proxy in front of the storefront must append to that header, and the storefront must be reachable only through them. When no IP address sits at that position, the storefront refuses to sign in and logs `ShopperAddressUnknownError`, instead of being counted under its own address.

With both variables empty, the storefront sends no address and the HTTP service counts the storefront server's own address. That is right in local development, where the browser and the storefront share `127.0.0.1`, and wrong anywhere else. The hops cannot be 0: Next.js keeps an `x-forwarded-for` the browser sends, so without a proxy that appends to it the browser would choose its own address.

## Storage

A session lives in Redis, never in process memory, because the storefront runs as [many instances](../instances.md) and any of them can serve the next request.

- The session id is 32 random bytes, base64url encoded.
- The Redis key is `web:session:` followed by the SHA-256 of the id, so a leaked Redis dump holds no usable cookie value.
- The value is the authentication the API returned: `{ accessToken, expiresAt, user }`. The key expires when the token does (`SET … PXAT`), and so does the cookie, so a session never outlives its token.
- A stored value without `accessToken`, written before sessions held tokens, counts as no session. The shopper signs in again once.
- The value is a live token. Keep the storefront Redis private: anyone who reads it can act as a signed-in shopper until the token expires.
- The cookie is `pimiento_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production.

Each Redis call has a 250 ms timeout. The client is created on first use and keeps reconnecting in the background, like the auth application's client. Process memory holds that client and nothing else.

## Fail closed

When Redis cannot be read or written, the storefront refuses instead of guessing:

- Sign-in answers `service-unavailable` and sets no cookie.
- Sign-out answers `service-unavailable` and keeps the cookie, so the shopper knows the session is still alive and can try again. It does the same when the HTTP API cannot revoke the token.
- The account page throws `SessionStoreUnavailableError`, and its error boundary asks the shopper to retry.

The header only checks whether the cookie exists, so the landing page renders while Redis is down. It grants nothing: the account page still checks the session in Redis.

## Ended sessions

A page cannot delete a cookie, so the account page sends the shopper through the `/session-ended` route handler, which can. It deletes the cookie only when Redis no longer holds its session, then redirects to `/login`. The header then stops showing the shopper as signed in.

`runWithSessionToken` sends the shopper there too. A Server Action that has something to do first when nobody is signed in, such as `addToCart`, uses `callWithSessionToken`, which answers `authentication-required` instead.

The route never deletes the cookie of a live session, so a cross-site link to it cannot sign anyone out. When Redis is down it keeps the cookie and still redirects.

## Account page

`/account` renders the user from `getCurrentUser()`, which reads the session and calls `GET /v1/users/me` with its token, so the page always shows the user as stored now. With no cookie, or a cookie Redis does not know, it redirects to `/session-ended`. When the API answers `authentication-required`, because the token expired, was revoked, or a password change ended it, it deletes the session and redirects there too. Any other failure throws, and the error boundary asks the shopper to retry. The page offers a password reset mail to the user's email, and signs out.

## Sign-out

The `signOut` Server Action calls `DELETE /v1/authentications/current` with the session token. On `204`, or on `authentication-required` because the token had already ended, it deletes the session and the cookie. It also deletes the cookie of the items that wait to be added, so they do not wait for the next person. On any other failure it keeps them and answers `service-unavailable`, so the token is never left alive behind a deleted session.

The password reset mail and the reset itself are sessionless, so the browser calls the API for both. The mail links to `/reset-password?token=…`, the address `PIMIENTO_AUTH_PASSWORD_RESET_URL` sets in the HTTP service. Email verification works the same way with `/verify-email?token=…`.
