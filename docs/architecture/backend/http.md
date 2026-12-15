# HTTP

Pimiento has exactly one HTTP service, `@pimiento/backend-http-service` at `packages/backend/services/http`. One public API is simpler to consume than one per application. Many gRPC services and many application packages are fine, but a new HTTP API is a new feature folder in that service, never a new HTTP service.

The HTTP service is a public driving adapter. Browsers and other untrusted clients call it directly, so it owns every check that the [gRPC trust boundary](./grpc.md#trust-boundary) leaves to the caller. It calls input ports from the application packages, like a gRPC service. It does not use the command bus, the query bus, or an event bus, and it does not reimplement use cases. It loads the container modules of each application it exposes and of every application those send commands or queries to, as [calling another application](./cqrs.md#calling-another-application) describes.

The service runs on the Inversify HTTP framework: `@inversifyjs/http-core` controllers served by `@inversifyjs/http-hono`. Controllers live under `src/<feature>/adapter/http/controllers` and inject input ports only.

## Contract

The OpenAPI document is the contract, written schema first. Like the service, the contract is one package for the whole API: `@pimiento/backend-http` (`packages/backend/libraries/http`). A new HTTP feature adds its schemas and tags to that document, never a contract package of its own. Its `openapi/v1/openapi.json` holds `info` and `components.schemas`. `paths` stay empty: `SwaggerUiProvider` from `@inversifyjs/http-open-api` fills them from the controller decorators (`@OasOperationId`, `@OasRequestBody`, `@OasResponse`, and so on). Request and response schemas are `$ref`s to the contract components. Nothing derives a schema from a TypeScript class.

`build` in the contract package generates the TypeScript types from the same JSON. Do not commit the generated code. A frontend imports the same package.

The service validates each body against the contract with `@inversifyjs/open-api-validation` (`OpenApiValidationPipe` and `@ValidatedBody()`). Request schemas set `additionalProperties: false`, so an unknown field is rejected. The service serves the document at `/docs/spec` and Swagger UI at `/docs`.

## Hono middleware

Middleware that answers by itself, such as CORS preflight, the body limit, and the request shape check, is registered on the Hono app the adapter receives as its custom app. Do not use Inversify global middleware for that on Hono: its wrapper drops the response the middleware returns.

## Failures

Every failure is `application/problem+json` with `type` `about:blank`, `title`, `status`, and a stable `code`. A global `@CatchError()` filter maps application errors to codes. An unknown error is a 500 `internal-error` whose cause is logged, never sent. The validator's messages are never sent either.

Attempt limits, the ID token nonce record, and access tokens live in Redis, because the service runs as [many instances](../instances.md). When Redis cannot be read or written, every operation that depends on it answers 503 `service-unavailable`.

## Authentication

Sign-in answers with an opaque access token, its expiry, and the user. The token is 32 random bytes, base64url encoded, and lives 7 days. Nothing extends it. A caller sends it back as `Authorization: Bearer <token>`, and an operation that needs a caller declares `@OasSecurity({ bearerAuth: [] })`. The service issues no cookie, because a cookie across the API and storefront origins would need CSRF protection and credentialed CORS.

The auth application stores the SHA-256 of each token in Redis (`auth:access-token:<hash>`) with the user id and the user's credential version, expiring at the token's expiry. The database increments the credential version on every password write, so a password change or reset ends every token issued before it. `DELETE /v1/authentications/current` revokes the token of the request and no other.

Controllers read the token with `@BearerToken()` and pass it to `AccessTokenInputPort`, which checks it on every request:

- A missing, malformed, unknown, expired, or revoked token, or one older than the user's last password change, answers 401 `authentication-required` with `WWW-Authenticate: Bearer`. A wrong password at sign-in stays 401 `authentication-failed`.
- A valid token whose user lacks the role an operation needs answers 403 `forbidden`. The role check lives in the auth application (`AccessTokenInputPort.authenticateAdmin`), so the HTTP service never reads or compares roles itself.
- An unreachable token store answers 503 `service-unavailable`. Tokens are never checked from process memory.

The CORS preflight allows `Authorization` and `Content-Type`, and each path allows only the methods it serves. An operation without a body, such as `GET /v1/users/me`, refuses a query string with 400 `invalid-request` and never reads the body.

## Roles

The HTTP service never takes a role from a request and never exposes an operation that grants one. In auth, self-service sign-up always creates a member. Admins are created only through the internal gRPC service. The HTTP service does not load `UserManagementContainerModule`, and lint forbids importing the management input port, its commands, and `UserRole` in production code.

The listen address, the trusted proxy hops, the allowed origins, and the forwarding secrets come from the `PIMIENTO_HTTP_*` environment variables, which belong to the service rather than to any application. The port is required, and `.env.example` sets 20021. With `PIMIENTO_HTTP_TRUST_PROXY_HOPS` above 0, every trusted proxy must append to `X-Forwarded-For`, and the service must be reachable only from the last proxy, or a client could choose the address its attempts are counted under.

## Forwarded client address

A trusted server that calls the API for a browser, such as the storefront signing a shopper in, names the browser's address in `Pimiento-Client-Address` and proves it is trusted with `Pimiento-Forwarding-Secret`. `PIMIENTO_HTTP_FORWARDING_SECRETS` lists the accepted secrets, separated by commas: none, one, or two during a rotation. Each is at least 32 visible ASCII characters other than a comma, and each is compared in constant time. A request that carries `Pimiento-Client-Address` without an accepted secret, or with a value that is not an IP address, is refused with 400 `invalid-request`, so a misconfigured caller fails loudly instead of being counted under its own address. Browsers cannot send either header, because the CORS preflight allows only `Authorization` and `Content-Type`. Never give a secret to a browser.

To rotate the secret without failed sign-ins:

1. Add the new secret to the HTTP service, after the old one: `PIMIENTO_HTTP_FORWARDING_SECRETS=<old>,<new>`. Deploy it.
2. Give the storefront the new secret in `PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET`. Deploy it.
3. Remove the old secret from the HTTP service. Deploy it.

`start` runs the service. `start:dev` also starts its dev dependencies from `packages/backend/tools`.
