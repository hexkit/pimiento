# Proposal

## Why

Sign-in checks a password or an ID token and answers with the user, but it proves nothing to the next request. `add-auth-user` left any token out because no operation needed a signed-in user. Stores need one: members read stores, and admins create and change them. So a signed-in caller needs a credential the HTTP API can check on every request, and a way to end it.

## What Changes

- Both sign-in operations issue an access token. They answer 200 with the token, the time it expires, and the user. Sign-up issues no token, because a new email must be verified before sign-in.
- An access token is opaque: 32 random bytes, base64url encoded. Only its SHA-256 hash is stored, in the auth Redis, and it expires 7 days after sign-in. Nothing extends it.
- A request authenticates with `Authorization: Bearer <token>`. The API reads the user behind the token on every request, so the roles it checks are the stored ones, never a copy taken at sign-in. A missing, malformed, unknown, expired, or revoked token is 401 `authentication-required` with `WWW-Authenticate: Bearer`. A signed-in user without the role an operation needs is 403 `forbidden`.
- New operations: `DELETE /v1/authentications/current` signs out by revoking the presented token. `GET /v1/users/me` returns the current user.
- A password reset, and a password set through the internal gRPC service, revoke every access token of that user before the password changes.
- The token store is shared state. When it cannot be read or written, sign-in, sign-out, the current user, and every password change answer 503 `service-unavailable` instead of passing.
- The CORS preflight allows `Authorization` as well as `Content-Type`, and the methods of the path it asks about.
- The storefront keeps the access token in its session, signs out through the API, and reads the account page user from `GET /v1/users/me`.

The auth application `@pimiento/backend-auth-application` owns the concept. The HTTP service `@pimiento/backend-http-service` and its contract `@pimiento/backend-http` expose it. The storefront `@pimiento/frontend-web` uses it.

Its `user-http-api` delta builds on the archived `add-password-reset` and `forward-storefront-client-address` changes.

## Capabilities

### New Capabilities

- `access-token`: Issue an access token at sign-in, find the user behind a token, revoke one token, and revoke every token of a user when the password changes.

### Modified Capabilities

- `user-http-api`: sign-in answers with an access token, bearer authentication, sign-out, the current user, operations other than `POST`, the preflight, and the new failure codes.

## Impact

- `@pimiento/backend-auth-application`: a new `accessTokens` feature with domain, application, and a Redis adapter. `UserSelfServiceInputPort` sign-in issues a token. The password reset and set-password handlers revoke tokens. The persistence port gains a read of the user behind a live reset token.
- `@pimiento/backend-auth-grcp`: loads the new container module, because set-password revokes tokens.
- `@pimiento/backend-http`: `Authentication` schema, `forbidden` and `authentication-required` problem codes, and a bearer security scheme.
- `@pimiento/backend-http-service`: sign-in answers, two new operations, bearer reading, the preflight, and request shape rules for operations without a body.
- `@pimiento/frontend-web`: the session holds the access token. Sign-out and the account page call the API.
- New Redis keys `auth:access-token:<hash>` and `auth:user-access-tokens:<user id>`. No database migration.
