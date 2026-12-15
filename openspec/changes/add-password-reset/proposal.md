# Proposal

## Why

A user who forgets their password has no way back in. The only way to change a password today is the internal `SetUserPassword` RPC, which no user can call.

A reset also closes the last gap in email verification. Someone who registers another person's email with a password holds that account while it is unverified. An owner with a provider takes it over by signing in, which removes the squatter's password. An owner without one can only verify the email by mail, and the squatter's password then keeps working. A reset lets that owner prove the email and replace the password in one step.

## What Changes

- A caller can request a password reset for an email. When a stored user has that email, the system issues a reset token and sends one mail to the stored email, through the mail application's exported `SendMailCommand`. The mail carries a link to the reset page: the configured page URL with a `token` query parameter. The page is a frontend route that does not exist yet. It reads `token`, asks for a new password, and calls the HTTP API.
- A request is honored whether or not the email is verified, and whether or not the user has a password. A user who signed up with a provider only can set a password this way.
- A reset token is 32 random bytes in base64url, expires 1 hour after it is issued, and is stored only as a hash. A user has at most one live reset token: issuing a new one replaces the previous link.
- Resetting with the live token and a valid new password replaces the password, marks the email verified, makes the reset token unusable, and removes any pending verification token, all in one step. The mail proves the email, so a reset verifies it. A password that breaks the password rule is refused and leaves the token live.
- Mail that cannot be handed over does not change the answer to a request. The token issued for it stays live, and the user requests another.
- The HTTP API gains two REST operations, both anonymous and both limited per client address: `POST /v1/password-reset-requests` with `{ "email" }` answers 202 in every case, and `POST /v1/password-resets` with `{ "token", "password" }` answers 204. The request operation is also limited per email, so it cannot flood an inbox. A reset does not sign the user in.
- The token check and hash that email verification uses become one shared token rule, so both mailed links follow it.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `user`: the reset mail, the reset link, one live reset token, resetting a password, requesting a reset, mail failures during a request, and the reset page configuration.
- `user-http-api`: the two new operations, their request shape, limits, and failure code.

## Impact

- `@pimiento/backend-auth-application` (`packages/backend/apps/auth/application`) owns the concept. It gains a Prisma migration that adds a reset token table, the commands, handlers, and error for issuing a token and resetting a password, two self-service input port methods, the reset mail builder, three attempt actions, and `PIMIENTO_AUTH_PASSWORD_RESET_URL`. It keeps depending on `@pimiento/backend-mail-application`.
- `@pimiento/backend-http` gains the two operations, their schemas, and the new failure code.
- `@pimiento/backend-http-service` gains two controllers and the new variable.
- `@pimiento/backend-auth-grcp` reads the new variable, because it builds the same auth environment. Its RPCs do not change.
- No change to the user representation, to the gRPC contract, or to the existing sign-up, sign-in, verification, and takeover behavior.
- No frontend page, no session, no password change with the current password, no mail that confirms a reset, and no gRPC RPC for a reset. Mail is English only.
