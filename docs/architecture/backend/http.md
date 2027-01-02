# HTTP

Pimiento has exactly one HTTP service, `@pimiento/backend-http-service` at `packages/backend/services/http`. One public API is simpler to consume than one per application. Many gRPC services and many application packages are fine, but a new HTTP API is a new feature folder in that service, never a new HTTP service.

The HTTP service is the public API gateway in front of the gRPC services. Browsers and other untrusted clients call it directly, so it owns every check that the [gRPC trust boundary](./grpc.md#trust-boundary) leaves to the caller. Once those checks pass, it calls the application's gRPC service and turns the answer into the HTTP contract. It does not reimplement use cases, and it does not load the container modules, the databases, or the buses of an application it reaches over gRPC.

Users, sign-in, and access tokens go through the auth gRPC service (`AccessTokenService`, `UserSelfService`, and `UserService` in `@pimiento/backend-auth-user-grpc`), stores through the store gRPC service, currencies through the price gRPC service, products through the product gRPC service, and tax classes, zones, taxes, tax rules, and tax requirements through the tax gRPC service. The HTTP service loads no application package, so it has no database, Redis, mail, or bus of its own: the auth service counts attempts, stores tokens, and sends mail. Lint forbids importing any `@pimiento/backend-*-application` package, in production code and specs alike.

The service runs on the Inversify HTTP framework: `@inversifyjs/http-core` controllers served by `@inversifyjs/http-hono`. Controllers live under `src/<feature>/adapter/http/controllers` and inject the gRPC clients they call.

## Calling gRPC services

A container module binds the generated client of the contract package, such as `StoreServiceClient` from `@pimiento/backend-store-store-grpc`, as a singleton built from an address in the HTTP environment (`PIMIENTO_HTTP_STORE_GRPC_ADDRESS`). A client that several features call, such as `AccessTokenServiceClient`, gets a container module of its own (`AuthGrpcClientContainerModule`), so it is bound once. The channel uses insecure credentials, because gRPC services are reachable only on the private network. A client is a connection, not shared state, so each instance keeps its own, as [running many instances](../instances.md#what-process-memory-may-hold) allows.

A controller authenticates first, then calls the RPC with `callGrpcUnary` from `@pimiento/backend-grpc` and a deadline, and builds the response body from the reply message:

```ts
await callGrpcUnary(
  this.accessTokenServiceClient.authenticateAdmin.bind(
    this.accessTokenServiceClient,
  ),
  { accessToken },
  AUTH_GRPC_TIMEOUT_MILLISECONDS,
);

const response: CreateStoreResponse = await callGrpcUnary(
  this.storeServiceClient.create.bind(this.storeServiceClient),
  { name: storeCreation.name },
  STORE_GRPC_TIMEOUT_MILLISECONDS,
);

return buildHttpStore(response);
```

The deadline is 5 seconds, except for the RPCs that verify an ID token (`SignInWithOAuth` and `SignUpWithOAuthIdentity`). Those can make up to three requests to the OpenID provider, of up to 5 seconds each, so their deadline is 20 seconds: a slow provider must reach the caller as `invalid-id-token`, not as a gateway timeout.

A controller does not catch a gRPC failure. The failure reaches the problem filter, as the next section describes. A reply without a message the contract marks as always present, such as a sign-in without its grant, is a bug in the gRPC service: the builder throws, and the filter answers 500.

## Contract

The OpenAPI document is the contract, written schema first. Like the service, the contract is one package for the whole API: `@pimiento/backend-http` (`packages/backend/libraries/http`). A new HTTP feature adds its schemas and tags to that document, never a contract package of its own. Its `openapi/v1/openapi.json` holds `info` and `components.schemas`. `paths` stay empty: `SwaggerUiProvider` from `@inversifyjs/http-open-api` fills them from the controller decorators (`@OasOperationId`, `@OasRequestBody`, `@OasResponse`, and so on). Request and response schemas are `$ref`s to the contract components. Nothing derives a schema from a TypeScript class.

`build` in the contract package generates the TypeScript types from the same JSON. Do not commit the generated code. A frontend imports the same package.

The service validates each body against the contract with `@inversifyjs/open-api-validation` (`OpenApiValidationPipe` and `@ValidatedBody()`). Request schemas set `additionalProperties: false`, so an unknown field is rejected. The service serves the document at `/docs/spec` and Swagger UI at `/docs`.

## Hono middleware

Middleware that answers by itself, such as CORS preflight, the body limit, and the request shape check, is registered on the Hono app the adapter receives as its custom app. Do not use Inversify global middleware for that on Hono: its wrapper drops the response the middleware returns.

## Failures

Every failure is `application/problem+json` with `type` `about:blank`, `title`, `status`, and a stable `code`. A global `@CatchError()` filter maps failures to codes. An unknown error is a 500 `internal-error` whose cause is logged, never sent. The validator's messages are never sent either.

A failed gRPC call is mapped by the `ErrorInfo` it carries, as [gRPC failures](./grpc.md#failures) describes, never by its status code alone or its details text. `problemCodeByReasonByGrpcErrorDomain` holds one table per domain. Each table is typed as a record over the contract's reason enum, so a reason added to the contract fails the build until the table maps it:

| Domain | Reason | Code | Status |
| --- | --- | --- | --- |
| `store.store.v1` | `INVALID_STORE` | `invalid-store` | 422 |
| `store.store.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `store.store.v1` | `STORE_NAME_ALREADY_USED` | `store-name-already-used` | 409 |
| `store.store.v1` | `STORE_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `store.store.v1` | `USER_NOT_FOUND` | `user-not-found` | 404 |
| `store.store.v1` | `USER_DIRECTORY_UNAVAILABLE` | `service-unavailable` | 503 |
| `fulfillment.fulfillment.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `FULFILLMENT_SET_NOT_FOUND` | `fulfillment-set-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `SERVICE_ZONE_NOT_FOUND` | `service-zone-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `GEO_ZONE_NOT_FOUND` | `geo-zone-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `SHIPPING_PROFILE_NOT_FOUND` | `shipping-profile-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `SHIPPING_OPTION_NOT_FOUND` | `shipping-option-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `STOCK_LOCATION_NOT_FOUND` | `stock-location-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `STOCK_LOCATION_IN_USE` | `stock-location-in-use` | 409 |
| `fulfillment.fulfillment.v1` | `CURRENCY_NOT_FOUND` | `currency-not-found` | 404 |
| `fulfillment.fulfillment.v1` | `TOO_MANY_GEO_ZONES`, `INVALID_FULFILLMENT_QUERY`, `INVALID_GEO_ZONE_CODE`, `INVALID_PRICE`, `INVALID_STOCK_LOCATION` | `invalid-request` | 400 |
| `fulfillment.fulfillment.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `PRICE_SERVICE_UNAVAILABLE`, `FULFILLMENT_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `price.currency.v1` | `CURRENCY_NOT_FOUND` | `currency-not-found` | 404 |
| `price.currency.v1` | `CURRENCY_CODE_ALREADY_USED` | `currency-code-already-used` | 409 |
| `price.currency.v1` | `CURRENCY_SYMBOL_ALREADY_USED` | `currency-symbol-already-used` | 409 |
| `price.currency.v1` | `CURRENCY_IN_USE` | `currency-in-use` | 409 |
| `price.currency.v1` | `PRICE_REGION_NOT_FOUND` | `price-region-not-found` | 404 |
| `price.currency.v1` | `PRICE_REGION_COUNTRY_ALREADY_USED` | `price-region-country-already-used` | 409 |
| `price.currency.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `price.currency.v1` | `INVALID_CURRENCY`, `INVALID_PRICE_REGION`, `INVALID_PRICE_REGION_QUERY` | `invalid-request` | 400 |
| `price.currency.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `PRICE_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `product.product.v1` | `PRODUCT_NOT_FOUND` | `product-not-found` | 404 |
| `product.product.v1` | `PRODUCT_VARIANT_NOT_FOUND` | `product-variant-not-found` | 404 |
| `product.product.v1` | `PRODUCT_IMAGE_NOT_FOUND` | `product-image-not-found` | 404 |
| `product.product.v1` | `PRODUCT_OPTION_NOT_FOUND` | `product-option-not-found` | 404 |
| `product.product.v1` | `PRODUCT_CATEGORY_NOT_FOUND` | `product-category-not-found` | 404 |
| `product.product.v1` | `PRODUCT_TAG_NOT_FOUND` | `product-tag-not-found` | 404 |
| `product.product.v1` | `PRODUCT_TYPE_NOT_FOUND` | `product-type-not-found` | 404 |
| `product.product.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `product.product.v1` | `SHIPPING_PROFILE_NOT_FOUND` | `shipping-profile-not-found` | 404 |
| `product.product.v1` | `TAX_CLASS_NOT_FOUND` | `tax-class-not-found` | 404 |
| `product.product.v1` | `CURRENCY_NOT_FOUND` | `currency-not-found` | 404 |
| `product.product.v1` | `PRODUCT_HANDLE_ALREADY_USED` | `product-handle-already-used` | 409 |
| `product.product.v1` | `PRODUCT_CATEGORY_HANDLE_ALREADY_USED` | `product-category-handle-already-used` | 409 |
| `product.product.v1` | `PRODUCT_TAG_VALUE_ALREADY_USED` | `product-tag-value-already-used` | 409 |
| `product.product.v1` | `PRODUCT_TYPE_VALUE_ALREADY_USED` | `product-type-value-already-used` | 409 |
| `product.product.v1` | `PRODUCT_VARIANT_CODE_ALREADY_USED` | `product-variant-code-already-used` | 409 |
| `product.product.v1` | `PRODUCT_VARIANT_OPTIONS_ALREADY_USED` | `product-variant-options-already-used` | 409 |
| `product.product.v1` | `PRODUCT_OPTION_IN_USE` | `product-option-in-use` | 409 |
| `product.product.v1` | `PRODUCT_CATEGORY_HAS_CHILDREN` | `product-category-has-children` | 409 |
| `product.product.v1` | `INVALID_PRODUCT_CATEGORY_PARENT` | `invalid-product-category-parent` | 409 |
| `product.product.v1` | `INVALID_PRODUCT_VARIANT_OPTIONS` | `invalid-product-variant-options` | 422 |
| `product.product.v1` | `INVALID_PRODUCT`, `INVALID_PRODUCT_QUERY`, `INVALID_PRICE` | `invalid-request` | 400 |
| `product.product.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `SHIPPING_PROFILE_DIRECTORY_UNAVAILABLE`, `TAX_CLASS_DIRECTORY_UNAVAILABLE`, `PRICE_SERVICE_UNAVAILABLE`, `PRODUCT_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `tax.tax.v1` | `TAX_CLASS_NOT_FOUND` | `tax-class-not-found` | 404 |
| `tax.tax.v1` | `TAX_ZONE_NOT_FOUND` | `tax-zone-not-found` | 404 |
| `tax.tax.v1` | `TAX_NOT_FOUND` | `tax-not-found` | 404 |
| `tax.tax.v1` | `TAX_RULE_NOT_FOUND` | `tax-rule-not-found` | 404 |
| `tax.tax.v1` | `TAX_REQUIREMENT_NOT_FOUND` | `tax-requirement-not-found` | 404 |
| `tax.tax.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `tax.tax.v1` | `TAX_CLASS_NAME_ALREADY_USED` | `tax-class-name-already-used` | 409 |
| `tax.tax.v1` | `TAX_RULE_RANK_ALREADY_USED` | `tax-rule-rank-already-used` | 409 |
| `tax.tax.v1` | `TAX_RELATION_CYCLE` | `tax-relation-cycle` | 409 |
| `tax.tax.v1` | `TAX_CLASS_IN_USE` | `tax-class-in-use` | 409 |
| `tax.tax.v1` | `TAX_ZONE_IN_USE` | `tax-zone-in-use` | 409 |
| `tax.tax.v1` | `TAX_IN_USE` | `tax-in-use` | 409 |
| `tax.tax.v1` | `TAX_REQUIREMENT_IN_USE` | `tax-requirement-in-use` | 409 |
| `tax.tax.v1` | `INVALID_TAX`, `INVALID_TAX_CLASS`, `INVALID_TAX_QUERY`, `INVALID_TAX_REQUIREMENT`, `INVALID_TAX_RULE`, `INVALID_TAX_ZONE` | `invalid-request` | 400 |
| `tax.tax.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `TAX_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `cart.cart.v1` | `CART_NOT_FOUND` | `cart-not-found` | 404 |
| `cart.cart.v1` | `CART_ITEM_NOT_FOUND` | `cart-item-not-found` | 404 |
| `cart.cart.v1` | `CART_SHIPPING_METHOD_NOT_FOUND` | `cart-shipping-method-not-found` | 404 |
| `cart.cart.v1` | `STORE_NOT_FOUND` | `store-not-found` | 404 |
| `cart.cart.v1` | `PRODUCT_VARIANT_NOT_FOUND` | `product-variant-not-found` | 404 |
| `cart.cart.v1` | `SHIPPING_OPTION_NOT_FOUND` | `shipping-option-not-found` | 404 |
| `cart.cart.v1` | `CART_ALREADY_OPEN` | `cart-already-open` | 409 |
| `cart.cart.v1` | `CART_ALREADY_COMPLETED` | `cart-already-completed` | 409 |
| `cart.cart.v1` | `CART_CHANGED` | `cart-changed` | 409 |
| `cart.cart.v1` | `CART_COUNTRY_CHANGED` | `cart-country-changed` | 409 |
| `cart.cart.v1` | `CART_COUNTRY_MISMATCH` | `cart-country-mismatch` | 409 |
| `cart.cart.v1` | `CART_LIMIT_REACHED` | `cart-limit-reached` | 409 |
| `cart.cart.v1` | `COUNTRY_NOT_SERVED` | `country-not-served` | 409 |
| `cart.cart.v1` | `PRODUCT_VARIANT_NOT_PRICED` | `product-variant-not-priced` | 409 |
| `cart.cart.v1` | `PRODUCT_VARIANT_NOT_SHIPPABLE` | `product-variant-not-shippable` | 409 |
| `cart.cart.v1` | `SHIPPING_OPTION_NOT_AVAILABLE` | `shipping-option-not-available` | 409 |
| `cart.cart.v1` | `USER_NOT_FOUND` | `authentication-required` | 401 |
| `cart.cart.v1` | `INVALID_CART`, `INVALID_CART_QUERY` | `invalid-request` | 400 |
| `cart.cart.v1` | `STORE_DIRECTORY_UNAVAILABLE`, `USER_DIRECTORY_UNAVAILABLE`, `PRODUCT_SERVICE_UNAVAILABLE`, `PRICE_SERVICE_UNAVAILABLE`, `FULFILLMENT_SERVICE_UNAVAILABLE`, `CART_DATABASE_UNAVAILABLE` | `service-unavailable` | 503 |
| `cart.cart.v1` | `CART_NOT_COMPLETABLE`, `CART_AMOUNT_CHANGED` | none | |
| `auth.user.v1` | `INVALID_USER` | `invalid-user` | 422 |
| `auth.user.v1` | `INVALID_USER_QUERY` | `invalid-request` | 400 |
| `auth.user.v1` | `USER_EMAIL_ALREADY_USED` | `email-already-used` | 409 |
| `auth.user.v1` | `OAUTH_IDENTITY_ALREADY_USED` | `oauth-identity-already-used` | 409 |
| `auth.user.v1` | `AUTHENTICATION_FAILED` | `authentication-failed` | 401 |
| `auth.user.v1` | `INVALID_ID_TOKEN` | `invalid-id-token` | 401 |
| `auth.user.v1` | `EMAIL_NOT_VERIFIED` | `email-not-verified` | 403 |
| `auth.user.v1` | `INVALID_EMAIL_VERIFICATION_TOKEN` | `invalid-verification-token` | 422 |
| `auth.user.v1` | `INVALID_PASSWORD_RESET_TOKEN` | `invalid-password-reset-token` | 422 |
| `auth.user.v1` | `TOO_MANY_ATTEMPTS` | `too-many-attempts` | 429 |
| `auth.user.v1` | `INVALID_ACCESS_TOKEN` | `authentication-required` | 401 |
| `auth.user.v1` | `ACCESS_FORBIDDEN` | `forbidden` | 403 |
| `auth.user.v1` | `ACCESS_TOKEN_STORE_UNAVAILABLE`, `ATTEMPT_STORE_UNAVAILABLE`, `OAUTH_NONCE_STORE_UNAVAILABLE`, `OAUTH_KEY_SET_REFRESH_STORE_UNAVAILABLE` | `service-unavailable` | 503 |
| `auth.user.v1` | `USER_NOT_FOUND`, `OAUTH_ISSUER_ALREADY_LINKED`, `EMAIL_ALREADY_VERIFIED` | none | |

A reason that no HTTP operation causes maps to `undefined` explicitly, so the table stays exhaustive and the failure is handled as unexpected. `authentication-required` also sends `www-authenticate: Bearer`.

A `RetryInfo` delay becomes a `retry-after` header in whole seconds. A failure without a reason the table knows (an unknown domain or reason, `INTERNAL`, or a failure of the channel itself) is logged. It answers 503 `service-unavailable` when its status is `UNAVAILABLE` or `DEADLINE_EXCEEDED`, because the service is down or slow and the request can be retried, and 500 `internal-error` otherwise. Every operation that calls a gRPC service therefore declares 503 in its OpenAPI responses.

Attempt limits, the ID token nonce record, and access tokens live in the auth service's Redis, because every service runs as [many instances](../instances.md). When Redis cannot be read or written, the auth service answers `UNAVAILABLE` with the reason of that store, and every operation that depends on it answers 503 `service-unavailable`. The attempt limits count the client address the HTTP service resolves and sends in each `UserSelfService` request.

## Attempt limits

The auth service counts self-service attempts in Redis, per client address or per email, over a fixed window. The window is part of what a limit means, so it lives in code and in the variable's name. The count comes from an optional variable of the auth gRPC service:

| Variable | Counts |
| --- | --- |
| `PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR` | Email verifications from one client address in an hour. |
| `PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR` | Verification mail requests from one client address in an hour. |
| `PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR` | Verification mail requests for one email in an hour. |
| `PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR` | Password resets from one client address in an hour. |
| `PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR` | Password reset mail requests from one client address in an hour. |
| `PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR` | Password reset mail requests for one email in an hour. |
| `PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES` | Password sign-ins for one email in 15 minutes. |
| `PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES` | Sign-ins from one client address in 15 minutes. |
| `PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR` | Sign-ups from one client address in an hour. |

A set variable is an integer from 1 through 1000000, and the attempt after that many answers 429 `too-many-attempts` with `retry-after`. An unset or blank variable turns that limit off: the auth service neither counts those attempts nor touches Redis for them, and it logs a warning naming the variable when it starts. The `.env.example` files leave every limit unset, so local development and the end-to-end suite run without limits. A deployment sets every one.

## Authentication

Sign-in answers with an opaque access token, its expiry, and the user. The token is 32 random bytes, base64url encoded, and lives 7 days. Nothing extends it. A caller sends it back as `authorization: Bearer <token>`, and an operation that needs a caller declares `@OasSecurity({ bearerAuth: [] })`. The service issues no cookie, because a cookie across the API and storefront origins would need CSRF protection and credentialed CORS.

The auth service stores the SHA-256 of each token in Redis (`auth:access-token:<hash>`) with the user id and the user's credential version, expiring at the token's expiry. The database increments the credential version on every password write, so a password change or reset ends every token issued before it. `DELETE /v1/authentications/current` revokes the token of the request and no other.

An operation that needs a signed-in caller declares `@UseGuard(AuthenticatedUserGuard)`, and one that needs an admin declares `@UseGuard(AdminUserGuard)`. Both guards live in the users feature, read the token from `authorization`, and send it to the `Authenticate` or `AuthenticateAdmin` RPC of `AccessTokenService`. A guard runs before the body is validated, so an anonymous caller gets 401 and a member 403 whatever body they send, and the controller method only does its own work. A guard that fails throws the gRPC error, which the problem filter maps like any other. Only an operation that needs the token or its user itself, such as `DELETE /v1/authentications/current`, `GET /v1/users/me`, or a [cart operation](#cart-operations), reads it with `@BearerToken()` and calls the RPC in the method. The auth service checks the token on every request:

- A missing, malformed, unknown, expired, or revoked token, or one older than the user's last password change, answers 401 `authentication-required` with `www-authenticate: Bearer`. A wrong password at sign-in stays 401 `authentication-failed`.
- A valid token whose user lacks the role an operation needs answers 403 `forbidden`. The role check lives in the auth service (`AuthenticateAdmin`), so the HTTP service never reads or compares roles itself.
- An unreachable token store answers 503 `service-unavailable`. Tokens are never checked from process memory.

The CORS preflight allows `authorization` and `content-type`, and each path allows only the methods it serves. An operation without a body, such as `GET /v1/users/me`, refuses a query string with 400 `invalid-request` and never reads the body. An operation marked `refusesBody` in `httpOperations`, such as `DELETE /v1/users/{userId}`, `DELETE /v1/stores/{storeId}`, and the store manager operations, also answers 400 `invalid-request` to a request with `transfer-encoding` or a non-zero `content-length`, checking the headers before the guard runs. An operation that reads query parameters lists their names in `httpOperations`, and the service refuses any other name with 400 `invalid-request` before the guard runs, as [query parameters](#query-parameters) describes; `@ValidatedQuery()` then validates each value against its OpenAPI parameter.

## Query parameters

A query parameter that takes several values always follows the OpenAPI `form` style with `explode: true`: the client repeats the name once per value, as in `?ids=a&ids=b`. Never pack several values into one parameter with a separator, such as `?ids=a,b`, and never invent a bracket syntax such as `?ids[]=a`.

- Declare the parameter with `style: 'form'`, `explode: true`, and the schema from `buildOneOrManyQuerySchema(itemSchema, maxItems)`. Hono hands the controller a string when the name is sent once and an array when it is repeated, so the schema accepts one item or an array of 1 to `maxItems` unique items.
- Type the field in the controller's parameters model as `string | string[]`, and turn it into an array with `readOneOrManyQueryValues` before calling the gRPC service.
- List the name under `explodedQueryParameters` in `httpOperations`, not under `queryParameters`. Only an exploded name may repeat. A single-valued name sent twice, such as `?page=1&page=2`, answers 400 `invalid-request` before the guard runs.
- A caller builds the query with `URLSearchParams.append` once per value, as the storefront and the end-to-end driver do.

## Pagination

An operation that lists a resource always answers one page. `@pimiento/backend-common` holds the page constants every layer uses: the default page is `DEFAULT_PAGE` (1), the default page size is `DEFAULT_PAGE_SIZE` (10), and the largest page size is `MAX_PAGE_SIZE` (50). `page` and `pageSize` are optional query parameters, and each must be a natural number when sent, with `pageSize` at most 50, at most 10 in the [list of carts](#cart-operations), or at most 5 in the one of [published products](#published-products), where 5 is also the default; anything else answers 400 `invalid-request`. The controller fills in the defaults, sends both to the gRPC service, and answers the page it read with: `{ items, page, pageSize }`. The application validates the same rules again, because a gRPC caller can skip the HTTP service.

`GET /v1/users` is the first such operation. Only an admin calls it (`AdminUserGuard`), and it reaches `UserService.FindMany`. Its `emailLike` parameter matches users whose email contains the text, ignoring case. The auth application refuses a substring of fewer than 3 characters once trimmed (`INVALID_USER_QUERY`), because a `pg_trgm` index (`User_email_trgm_idx`) serves `LIKE '%…%'` only from 3 characters, the length of a trigram. The Prisma adapter escapes `%`, `_`, and `\` before matching, since Prisma's `contains` does not. Its `ids` parameter is an [exploded](#query-parameters) list of 1 to 50 unique user identifiers, `?ids=a&ids=b`, and an identifier that is not a UUID matches no user. The storefront uses it to show the email of each store manager.

`GET /v1/stores` lists the stores the same way. An admin lists every store, and a store manager only the stores they manage, so the operation declares `@UseGuard(AnyStoreManagerOrAdminUserGuard)`, which refuses a user who manages no store with 403 `forbidden`. For a store manager the controller asks `StoreManagerService.FindMany` for the stores of the user, limited to the requested `ids` when there are any, and sends only those identifiers to `StoreService.FindMany`. When there are none it answers an empty page without that call, because an empty `ids` filter would match every store. `StoreService.FindMany` orders stores by name, then by identifier. The `ids` parameter is an [exploded](#query-parameters) list of 1 to 50 identifiers, and one that is not a UUID, or that names a store the manager does not manage, matches nothing. Its `nameLike` parameter matches stores whose name contains the text, ignoring case, and the order stays the same. The store application refuses a substring of fewer than 3 characters once trimmed, or an out-of-range page or page size, with `INVALID_STORE_QUERY`, which maps to `invalid-request`. It trims the substring but keeps its letter case: the Prisma adapter matches with `contains` in `insensitive` mode (`ILIKE`), after escaping `%`, `_`, and `\` like the auth adapter, and a `pg_trgm` index (`Store_name_trgm_idx`) serves `ILIKE '%…%'` from 3 characters. The storefront uses it to show the first stores while the user types a name.

The [fulfillment lists](#fulfillment-operations) work the same way, scoped to one store or one fulfillment set, and so do the [price region list](#price-region-operations), scoped to one store, and the [product lists](#product-operations), scoped to one store or one product.

### Missing parents

A gRPC find answers nothing for a parent that does not exist, as [gRPC reads](./grpc.md#reads) describes, but the HTTP API answers 404 for it. The gateway makes the difference. It calls `FindMany` first, with a filter for every identifier of the path, and only when the answer is empty does it ask for the parent with `FindOne`, so a list with items costs one call. A missing parent is a `ProblemError`:

| Operation | Parent it asks for | Code |
| --- | --- | --- |
| `GET /v1/stores/{storeId}/managers` | the store | `store-not-found` |
| `GET …/fulfillment-sets/{fulfillmentSetId}/service-zones` | the fulfillment set, in the store | `fulfillment-set-not-found` |
| `GET …/shipping-profiles/{shippingProfileId}/shipping-options` | the shipping profile, in the store | `shipping-profile-not-found` |
| `GET …/service-zones/{serviceZoneId}/geo-zones` | the service zone, in the fulfillment set and the store, then the fulfillment set | `service-zone-not-found` or `fulfillment-set-not-found` |
| `GET …/products/{productId}/variants` | the product, in the store | `product-not-found` |
| `GET …/published-products/{productId}/variants` | the published product, in the store | `product-not-found` |
| `GET /v1/stores/{storeId}/countries` | the store | `store-not-found` |
| `GET …/taxes/{taxId}/tax-rules` | the tax, in the store | `tax-not-found` |
| `GET /v1/carts/{cartId}/shipping-options` | the cart, of the user | `cart-not-found` |

`findStoreOrThrow` and `findFulfillmentSetOrThrow` hold the checks that several operations share, `findProductOrThrow` the one of the variant list, `findPublishedProductOrThrow` the one of the published variant list, `findTaxOrThrow` the one of the tax rule list, and `checkCartExists` the one of the shipping options of a cart. An operation that reads one entity, such as `GET /v1/stores/{storeId}`, calls `FindOne` and answers the entity's 404 when the response carries none.

## Admin operations

`DELETE /v1/users/{userId}` lets an admin delete another user. The controller authenticates the caller with `Authenticate` and answers 409 `cannot-delete-current-user` when the lowercased identifier is the caller's, asks auth for the user with `FindOne` and answers 404 `user-not-found` when there is none, then calls `DeleteMany` and answers 204. A failure the controller decides itself, such as these two, is a `ProblemError` carrying its problem code, which the problem filter maps like a gRPC reason. `INVALID_USER_IDS` maps to no code: the controller always sends one identifier, so an HTTP request cannot cause it, and it answers 500.

`GET /v1/stores/{storeId}/managers`, `PUT /v1/stores/{storeId}/managers/{userId}`, and `DELETE /v1/stores/{storeId}/managers/{userId}` list, add, and remove the managers of a store through `StoreManagerService`. Only an admin calls them. The list answers `{"managers":[{"userId":"…"}]}`, and the add and the remove answer 204. Identifiers reach the store service unchanged, and the store application validates and lowercases them: a malformed user identifier on an add answers 404 `user-not-found`.

`DELETE /v1/stores/{storeId}` deletes a store through `StoreService.Delete` and answers 204. The database deletes the managers of the store with it (`ON DELETE CASCADE`). An admin or a manager of that store calls it, so the operation declares `@UseGuard(StoreManagerOrAdminUserGuard)` from the stores feature. The guard calls `AuthenticateAdmin` first, and an admin passes. On `ACCESS_FORBIDDEN` it calls `Authenticate` for the user, then `StoreManagerService.FindOne` with the store and the user, and passes when it answers a manager. Otherwise it throws a `ProblemError` with `forbidden`, so a signed-in user who manages another store gets 403. The guard reads no role: the role check stays in `AuthenticateAdmin`, and being a manager is store data. Before it refuses a user, the guard asks for the store with `StoreService.FindOne`: an unknown store answers 404 `store-not-found`, for a member as for an admin, because any signed-in user may already read a store by its identifier.

## Fulfillment operations

An admin or a manager of the store manages its stock locations, its fulfillment sets, their service zones, the geo zones of each service zone, its shipping profiles, and the shipping options of each profile. Every operation, reads included, declares `@UseGuard(StoreManagerOrAdminUserGuard)` and calls the fulfillment gRPC service with `StockLocationServiceClient`, `FulfillmentSetServiceClient`, `ServiceZoneServiceClient`, `GeoZoneServiceClient`, `ShippingProfileServiceClient`, or `ShippingOptionServiceClient` from `@pimiento/backend-fulfillment-grpc`, all bound to the one `PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS`:

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/stock-locations` | `StockLocationService.CreateMany` with one location | 201 `StockLocation` |
| `GET /v1/stores/{storeId}/stock-locations` | `StockLocationService.FindMany` | 200 `StockLocationPage` |
| `PATCH /v1/stores/{storeId}/stock-locations/{stockLocationId}` | `StockLocationService.Update` | 200 `StockLocation` |
| `DELETE /v1/stores/{storeId}/stock-locations/{stockLocationId}` | `StockLocationService.DeleteMany` with one identifier | 204 |
| `POST /v1/stores/{storeId}/fulfillment-sets` | `FulfillmentSetService.CreateMany` with one set | 201 `FulfillmentSet` |
| `GET /v1/stores/{storeId}/fulfillment-sets` | `FulfillmentSetService.FindMany` | 200 `FulfillmentSetPage` |
| `PATCH /v1/stores/{storeId}/fulfillment-sets/{fulfillmentSetId}` | `FulfillmentSetService.Update` | 200 `FulfillmentSet` |
| `DELETE /v1/stores/{storeId}/fulfillment-sets/{fulfillmentSetId}` | `FulfillmentSetService.DeleteMany` with one identifier | 204 |
| `POST …/fulfillment-sets/{fulfillmentSetId}/service-zones` | `ServiceZoneService.CreateMany` with one zone | 201 `ServiceZone` |
| `GET …/fulfillment-sets/{fulfillmentSetId}/service-zones` | `ServiceZoneService.FindMany` | 200 `ServiceZonePage` |
| `DELETE …/service-zones/{serviceZoneId}` | `ServiceZoneService.DeleteMany` with one identifier | 204 |
| `POST …/service-zones/{serviceZoneId}/geo-zones` | `ServiceZoneService.AddGeoZones` | 201 `GeoZoneList` |
| `GET …/service-zones/{serviceZoneId}/geo-zones` | `GeoZoneService.FindMany` | 200 `GeoZonePage` |
| `DELETE …/geo-zones/{geoZoneId}` | `ServiceZoneService.DeleteGeoZone` | 204 |
| `POST /v1/stores/{storeId}/shipping-profiles` | `ShippingProfileService.CreateMany` with one profile | 201 `ShippingProfile` |
| `GET /v1/stores/{storeId}/shipping-profiles` | `ShippingProfileService.FindMany` | 200 `ShippingProfilePage` |
| `PATCH /v1/stores/{storeId}/shipping-profiles/{shippingProfileId}` | `ShippingProfileService.Update` | 200 `ShippingProfile` |
| `DELETE /v1/stores/{storeId}/shipping-profiles/{shippingProfileId}` | `ShippingProfileService.DeleteMany` with one identifier | 204 |
| `POST …/shipping-profiles/{shippingProfileId}/shipping-options` | `ShippingOptionService.CreateMany` with one option | 201 `ShippingOption` |
| `GET …/shipping-profiles/{shippingProfileId}/shipping-options` | `ShippingOptionService.FindMany`, then `PriceService.FindMany` | 200 `ShippingOptionPage` |
| `PATCH …/shipping-options/{shippingOptionId}` | `ShippingOptionService.Update`, then `PriceService.FindMany` | 200 `ShippingOption` |
| `DELETE …/shipping-options/{shippingOptionId}` | `ShippingOptionService.DeleteMany` with one identifier | 204 |

The path names the whole chain, and every link is checked, by the fulfillment service on a write and by the [filters of the find](#missing-parents) on a list: a fulfillment set of another store answers 404 `fulfillment-set-not-found`, a service zone of another set `service-zone-not-found`, and a geo zone of another service zone `geo-zone-not-found`, so a manager of one store never reaches the data of another. Malformed identifiers answer the same 404. A geo zone addition takes 1 to 50 geo zones, and a client sends several requests to add more. Every geo zone names an assigned ISO 3166-1 alpha-2 country code, and every province, city, or zip geo zone an ISO 3166-2 subdivision of that country, without the country prefix (`M` for `ES-M`). The OpenAPI document checks only the shape of the codes; the fulfillment application checks them with [`@pimiento/backend-iso-3166`](../../../packages/backend/libraries/iso-3166) before any write, for geo zone additions and for service zones created with geo zones, and refuses an unknown code with `INVALID_GEO_ZONE_CODE`, which maps to 400 `invalid-request`. A subdivision of any level counts, so both `ES-M` (a province) and `ES-MD` (an autonomous community) are accepted, and a geo zone of a region covers the provinces inside it. A city and a postal code match an address ignoring case and the spaces around them. Deleting a fulfillment set deletes its service zones and their geo zones, and deleting a service zone deletes its geo zones.

The fulfillment set and service zone lists are [paginated](#pagination) and ordered by name, then by identifier. An optional `nameLike` keeps only the names that contain it, ignoring case. An optional `ids`, an [exploded](#query-parameters) list of 1 to 50 identifiers (`?ids=a&ids=b`), keeps only those items, so a client reads one fulfillment set or service zone through its list, never through a `GET …/{id}` operation; an identifier that is not a UUID matches nothing. The fulfillment application refuses a substring of fewer than 3 characters once trimmed, or an out-of-range page or page size, with `INVALID_FULFILLMENT_QUERY`, which maps to 400 `invalid-request`; the OpenAPI document already refuses a shorter `nameLike`. Without `nameLike`, a B-tree index over the parent, the name and the identifier (`FulfillmentSet_store_id_name_id_idx`, `ServiceZone_fulfillment_set_id_name_id_idx`) reads one page in order. The Prisma adapters escape `%`, `_`, and `\` and match with `contains` in `insensitive` mode (`ILIKE`). With `nameLike`, each search filters on its parent and on the name, so each table also has a GIN index over both columns: `FulfillmentSet_store_id_name_trgm_idx` on `(store_id uuid_ops, name gin_trgm_ops)` and `ServiceZone_fulfillment_set_id_name_trgm_idx` on `(fulfillment_set_id uuid_ops, name gin_trgm_ops)`. `btree_gin` supplies the `uuid_ops` class, and `pg_trgm` serves `ILIKE '%…%'` from 3 characters, the length of a trigram, so one index scan answers both conditions. A fulfillment set search of a store identifier that is not a UUID, or that no store has, answers an empty page to an admin, while the guard answers a manager 404 `store-not-found` before the search runs. A service zone search filters on the fulfillment set and the store, and answers 404 `fulfillment-set-not-found` when the store has no such set.

A stock location is where the goods of a store leave from: a name of 1 to 128 characters, which two stock locations of a store may share, and an address. The address needs a first line, a country, and, when ISO 3166-2 divides the country, a subdivision; the city, the postal code, the second line, the company, and the phone are optional. The fulfillment application checks the codes with `@pimiento/backend-iso-3166` and refuses a bad address with `INVALID_STOCK_LOCATION`, which maps to 400 `invalid-request`. An address sent in an update replaces the whole address. A store that had fulfillment sets before stock locations existed has one named `Unknown location`, with the country `ZZ`, until a manager writes its real address. Its carts have taxes all the same, unless a tax rule looks at where a delivery leaves from: they then have the issue `taxes-unknown`. Its list takes the same `nameLike`, `ids`, `page`, and `pageSize` as the fulfillment set list, with the same order, limits, and kinds of index.

Every fulfillment set names one stock location of its store, given at its creation, and an update may change its name or its stock location without touching its service zones. A stock location of another store answers 404 `stock-location-not-found`. Deleting a stock location that a fulfillment set names answers 409 `stock-location-in-use`: a foreign key decides it, so a fulfillment set created at the same time cannot slip through. The fulfillment set list also takes `stockLocationIds`, an exploded list like `ids`, which answers the fulfillment sets that use a stock location.

A shipping profile has a name of 1 to 128 characters, and two profiles of a store may share one. The fulfillment service checks that the profile belongs to the store of the path: a profile of another store answers 404 `shipping-profile-not-found`, on a rename as on a deletion. Its list takes the same `nameLike`, `ids`, `page`, and `pageSize` as the fulfillment set list, with the same order and limits, and has the same two indexes: `ShippingProfile_store_id_name_id_idx` and `ShippingProfile_store_id_name_trgm_idx`. The gRPC answers also carry the creation and update times, which the HTTP API leaves out.

A shipping option belongs to a shipping profile and delivers to a service zone of the same store. Its creation body carries its price set: 1 to 50 prices, each a currency `code`, an integer `value`, and the number of `decimals` of that value, so 10.50 is `{"currencyCode":"usd","decimals":2,"value":1050}`. The fulfillment service [writes the price set](./entity-references.md#entities-only-you-write) in the price service. An update may change the name, the service zone, or the prices, and prices sent replace every price of the option. The fulfillment service answers only the identifier of a price set, so a list and an update read the prices with `PriceService.FindMany`, in one call for the whole page. A creation answers the prices of its request instead, so it cannot fail after the option is stored. The list is ordered by name, then by identifier, and takes `ids`, `page`, and `pageSize`. A shipping option of another profile answers 404 `shipping-option-not-found`, and an unknown currency 404 `currency-not-found`.

The geo zone list of a service zone is paginated too, oldest first, then by identifier, with no filter. It filters on the whole chain, and a B-tree index over the service zone, the creation time and the identifier (`GeoZone_service_zone_id_created_at_id_idx`) reads one page in order.

## Currency operations

Only an admin (`AdminUserGuard`) creates, updates, or deletes a currency. An admin or a manager of any store lists them, because a manager prices the shipping options and the product variants of their store and sets the currency of its price regions, so the list declares `@UseGuard(AnyStoreManagerOrAdminUserGuard)` from the stores feature. That guard works like `StoreManagerOrAdminUserGuard`, but asks `StoreManagerService.FindOne` for the user alone, in no particular store. The operations call `CurrencyServiceClient` from `@pimiento/backend-price-currency-grpc`, bound to `PIMIENTO_HTTP_PRICE_GRPC_ADDRESS`:

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/currencies` | `CurrencyService.CreateMany` with one currency | 201 `Currency` |
| `GET /v1/currencies` | `CurrencyService.FindMany` | 200 `CurrencyList` |
| `PATCH /v1/currencies/{currencyCode}` | `CurrencyService.Update` | 200 `Currency` |
| `DELETE /v1/currencies/{currencyCode}` | `CurrencyService.FindOne`, then `CurrencyService.Delete` | 204 |

The API knows a currency by its code, 1 to 32 lowercase letters, and never answers its identifier. The code never changes. The list is always whole, ordered by code, and an optional [exploded](#query-parameters) `codes` keeps only those currencies. Two currencies share neither a code nor a symbol. A currency that a price or a price region uses is not deleted: it answers 409 `currency-in-use`.

## Price region operations

A price region gives a group of countries the currency a store prices them in. An admin or a manager of the store manages them. Every operation, reads included, declares `@UseGuard(StoreManagerOrAdminUserGuard)` and calls `PriceRegionServiceClient` or `PriceRegionCountryServiceClient` from `@pimiento/backend-price-currency-grpc`, both bound to `PIMIENTO_HTTP_PRICE_GRPC_ADDRESS`:

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/price-regions` | `PriceRegionService.CreateMany` with one region | 201 `PriceRegion` |
| `GET /v1/stores/{storeId}/price-regions` | `PriceRegionService.FindMany`, then `PriceRegionCountryService.FindMany` | 200 `PriceRegionPage` |
| `PATCH /v1/stores/{storeId}/price-regions/{priceRegionId}` | `PriceRegionService.Update`, then `PriceRegionCountryService.FindMany` | 200 `PriceRegion` |
| `DELETE /v1/stores/{storeId}/price-regions/{priceRegionId}` | `PriceRegionService.DeleteMany` with one identifier | 204 |

A price region has a name of 1 to 128 characters, which two price regions of a store may share, a currency `code`, whether its prices include taxes (`pricesIncludeTax`), and 1 to 249 distinct countries, each an assigned ISO 3166-1 alpha-2 code. The OpenAPI document checks only the shape of the codes; the price application checks them with [`@pimiento/backend-iso-3166`](../../../packages/backend/libraries/iso-3166) before any write, and refuses an unknown one with `INVALID_PRICE_REGION`, which maps to 400 `invalid-request`. A creation must say whether the prices include taxes, because a shopper pays the difference. An update may change the name, the currency, that answer, or the countries, and countries sent replace every country of the region. A country is in at most one price region of a store: a creation or an update that names a country of another one answers 409 `price-region-country-already-used` and changes nothing. A unique index over the store and the country (`PriceRegionCountry_store_id_country_code_key`) enforces it, so the rule holds for requests that reach different instances at once. An unknown currency answers 404 `currency-not-found`, and a price region of another store 404 `price-region-not-found`, on an update as on a deletion.

The gRPC service answers price regions without their countries, so a list and an update read them with `PriceRegionCountryService.FindMany`, in one call for the whole page. A creation answers the countries of its request instead, so it cannot fail after the region is stored. The list is ordered by name, then by identifier, and takes `ids`, `page`, and `pageSize`. Deleting a store deletes its price regions once the price listener service consumes `store.stores.deleted`, as [entity references](./entity-references.md) describes.

### Store countries

`GET /v1/stores/{storeId}/countries` tells anyone, with or without an account, where a store sells and in which currency, so it declares no guard. It answers 200 `StoreCountryPage`, where each `StoreCountry` is a `countryCode` and its `Currency`, ordered by code. It never names the price region, which is how the store organizes itself. It takes `countryCodes`, an [exploded](#query-parameters) list of 1 to 50 codes, `page`, and `pageSize`.

The controller reads the page with `PriceRegionCountryService.FindMany`, then the price regions of those countries, then their currencies, each in one call. When a price region is deleted between those calls, its countries are left out, so a page before the last one may be short. The answer says whether there is a next page with `hasNextPage`, and a client must not count the items instead.

## Product operations

An admin or a manager of the store manages its products, their variants, and the options, categories, tags, and types that classify them. A product belongs to exactly one store, and so do its options, categories, tags, and types. Every operation, reads included, declares `@UseGuard(StoreManagerOrAdminUserGuard)` and calls the product gRPC service with `ProductServiceClient`, `ProductVariantServiceClient`, `ProductOptionServiceClient`, `ProductCategoryServiceClient`, `ProductTagServiceClient`, or `ProductTypeServiceClient` from `@pimiento/backend-product-grpc`, all bound to the one `PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS`:

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/products` | `ProductService.CreateMany` with one product | 201 `Product` |
| `GET /v1/stores/{storeId}/products` | `ProductService.FindMany` | 200 `ProductPage` |
| `PATCH /v1/stores/{storeId}/products/{productId}` | `ProductService.Update` | 200 `Product` |
| `DELETE /v1/stores/{storeId}/products/{productId}` | `ProductService.DeleteMany` with one identifier | 204 |
| `POST …/products/{productId}/variants` | `ProductVariantService.CreateMany` with one variant | 201 `ProductVariant` |
| `GET …/products/{productId}/variants` | `ProductVariantService.FindMany`, then `PriceService.FindMany` | 200 `ProductVariantPage` |
| `GET …/taxes/{taxId}/tax-rules` | the tax, in the store | `tax-not-found` |
| `PATCH …/variants/{productVariantId}` | `ProductVariantService.Update`, then `PriceService.FindMany` | 200 `ProductVariant` |
| `DELETE …/variants/{productVariantId}` | `ProductVariantService.DeleteMany` with one identifier | 204 |
| `POST /v1/stores/{storeId}/product-options` | `ProductOptionService.CreateMany` with one option | 201 `ProductOption` |
| `GET /v1/stores/{storeId}/product-options` | `ProductOptionService.FindMany` | 200 `ProductOptionPage` |
| `PATCH /v1/stores/{storeId}/product-options/{productOptionId}` | `ProductOptionService.Update` | 200 `ProductOption` |
| `DELETE /v1/stores/{storeId}/product-options/{productOptionId}` | `ProductOptionService.DeleteMany` with one identifier | 204 |
| `POST /v1/stores/{storeId}/product-categories` | `ProductCategoryService.CreateMany` with one category | 201 `ProductCategory` |
| `GET /v1/stores/{storeId}/product-categories` | `ProductCategoryService.FindMany` | 200 `ProductCategoryPage` |
| `PATCH /v1/stores/{storeId}/product-categories/{productCategoryId}` | `ProductCategoryService.Update` | 200 `ProductCategory` |
| `DELETE /v1/stores/{storeId}/product-categories/{productCategoryId}` | `ProductCategoryService.DeleteMany` with one identifier | 204 |
| `POST /v1/stores/{storeId}/product-tags` | `ProductTagService.CreateMany` with one tag | 201 `ProductTag` |
| `GET /v1/stores/{storeId}/product-tags` | `ProductTagService.FindMany` | 200 `ProductTagPage` |
| `PATCH /v1/stores/{storeId}/product-tags/{productTagId}` | `ProductTagService.Update` | 200 `ProductTag` |
| `DELETE /v1/stores/{storeId}/product-tags/{productTagId}` | `ProductTagService.DeleteMany` with one identifier | 204 |
| `POST /v1/stores/{storeId}/product-types` | `ProductTypeService.CreateMany` with one type | 201 `ProductType` |
| `GET /v1/stores/{storeId}/product-types` | `ProductTypeService.FindMany` | 200 `ProductTypePage` |
| `PATCH /v1/stores/{storeId}/product-types/{productTypeId}` | `ProductTypeService.Update` | 200 `ProductType` |
| `DELETE /v1/stores/{storeId}/product-types/{productTypeId}` | `ProductTypeService.DeleteMany` with one identifier | 204 |

An answer always holds every property, with `null` for the ones that are not set. In an update, a missing property is unchanged and `null` clears it. The gRPC contract tells the two apart with its `Nullable*` messages: `buildGrpcNullableValue` leaves the message out for a missing property, sends an empty message for `null`, and sends the value otherwise. A list sent replaces the whole list, and an empty one empties it, so `buildGrpcRepeatedValues` wraps a list only when the body has it.

A resource of another store answers the 404 of its kind, such as `product-not-found` or `product-tag-not-found`, whether the path or the body names it, and a variant of another product answers 404 `product-variant-not-found`. A product has a handle that is unique in the store, built from its title when the body sends none, and a product without a status is a draft. A category has a handle built from its name in the same way. The SKU, barcode, EAN, and UPC of a variant are each unique in the store, and so is the value of a tag or a type. A repeated one answers 409.

A request body has at most 16 KiB, and a larger one answers 413 `payload-too-large`. A product carries a description, images, and options, so creating or updating one takes up to 512 KiB, and a product option with its values up to 64 KiB. A tax, a tax rule, or a tax requirement takes up to 64 KiB, and a tax zone, with up to 500 areas, up to 128 KiB. `maxBodyBytes` in `httpOperations` sets the limit of an operation.

The products of a store share its product options. An item of `options` in a product body is one of two shapes: with an `optionId`, it uses an option of the store and offers the `valueIds` it lists; with a `title` and `values`, it creates an exclusive option, which only that product uses and which is deleted once the product stops using it. `buildGrpcProductOptionSelection` maps them to the `existing` and `exclusive` cases of the gRPC message. An option that a product uses is not deleted, and neither is a value that a product offers or a variant has: both answer 409 `product-option-in-use`.

A variant has exactly one value of every option of its product, among the values the product offers. Any other set of values answers 422 `invalid-product-variant-options`, and the values of another variant of the product 409 `product-variant-options-already-used`. An option added to a product later leaves its variants without a value of it until they are updated. A variant has a price set, like a [shipping option](#fulfillment-operations), but its price set may hold no price. The product service [writes the price set](./entity-references.md#entities-only-you-write) in the price service and answers only its identifier, so a list and an update read the prices with `PriceService.FindMany`, in one call for the whole page, and a creation answers the prices of its request.

A category may have a parent in the same store. Moving it under itself or one of its descendants answers 409 `invalid-product-category-parent`, and deleting one that has children answers 409 `product-category-has-children`. The API leaves out the materialized path (`mpath`) that the gRPC service answers, because a client only needs the parent and the `ancestors`, the identifiers and names from the root to the parent. Deleting a category, a tag, or a type leaves its products without it. Deleting a product deletes its variants, their price sets, and its exclusive options. Deleting a shipping profile sets the `shippingProfileId` of its products to `null` once the product listener service consumes the event, as [entity references](./entity-references.md) describes.

A product in a category is in every category above it too. Only the categories someone chose are stored and answered in `categoryIds`; the ones above are implied by the tree, so moving a category moves its products without touching them, and `productIds` finds the chosen categories, each with its `ancestors`.

`categoryIds` and `tagIds` of a product update replace every category and tag. To change some and keep the others, a client sends `categoryIdsToAdd`, `categoryIdsToRemove`, `tagIdsToAdd`, or `tagIdsToRemove` instead, so two people who edit the same product do not undo each other. Adding what the product has and removing what it does not have change nothing. A body that both replaces and adds or removes, or that leaves the product with more than 50 categories or tags, answers 400 `invalid-request`. The product service counts them in the transaction that adds them, with the row of the product locked, so the limit holds for requests that reach different instances at once.

A category may name one [tax class](#tax-class-operations) of the store in `taxClassId`. A tax class of another store answers 404 `tax-class-not-found`, and `null` clears it. The categories below inherit it, and so do the products in any of them, so a category and a product also answer a read-only `effectiveTaxClass`: the `taxClassId` that applies and the `productCategoryId` it comes from, or `null`. The most specific one wins:

- A category has its own tax class, or that of its closest ancestor with one.
- A product has the tax class set on the deepest category among its categories and their ancestors. Between categories of the same depth, the first in the order of the category list wins.

The product service computes it on every read, so moving a category or changing its tax class changes its products at once. Deleting a tax class sets the `taxClassId` of its categories to `null` once the product listener service consumes the event, as with a shipping profile.

Every list is [paginated](#pagination) and takes `ids`, an [exploded](#query-parameters) list of 1 to 50 identifiers, so a client reads one item through its list, never through a `GET …/{id}` operation. The other filters are basic on purpose, because shoppers use the [published product search](#published-product-search) instead:

| List | Filters besides `ids` | Order |
| --- | --- | --- |
| Products | `titleLike`, and `statuses`, which is exploded | title, then identifier |
| Variants | none | rank, then title, then identifier |
| Options | `titleLike` and `isExclusive`, `true` or `false` | title, then identifier |
| Categories | `name`, `nameLike`, and `parentCategoryIds` and `productIds`, which are exploded | rank, then name, then identifier |
| Tags | `value`, `valueLike`, and `productIds`, which is exploded | value, then identifier |
| Types | `valueLike` | value, then identifier |

A `titleLike`, `nameLike`, or `valueLike` keeps the items that contain the text, ignoring case, and needs at least 3 characters once trimmed. A shorter one answers 400 `invalid-request`. The `name` of a category and the `value` of a tag keep the items with exactly that text, ignoring case, however short it is, so a client finds `TV` with them. The trigram index of the `Like` filter serves both. Spaces around the name of a category or the value of a tag are dropped when it is saved. `parentCategoryIds` keeps the categories directly under one of those, so a client finds what stops the deletion of a category.

## Published product search

Anyone searches the published products, with or without an account, so these operations declare no guard. They call `IndexedProductService.FindMany` with `IndexedProductServiceClient`, and [product search](./product-search.md) describes the index behind it:

| Operation | Searches | Answer |
| --- | --- | --- |
| `POST /v1/stores/products/searches` | Every store | 200 `ProductSearchResultPage` |
| `POST /v1/stores/{storeId}/products/searches` | One store, or 404 `store-not-found` | 200 `ProductSearchResultPage` |

A search is a `POST` because its criteria are an object, `ProductSearch`, and it creates nothing, so it answers 200. Every property is optional:

- `text`, of at most 200 characters, tolerates typos. A match in the title counts far more than one in the description.
- `priceRange` has a `currencyCode` and a `minimum`, a `maximum`, or both, inclusive. Each is a `PriceAmount`, a `value` with its `decimals`, never a floating-point number.
- `sort` is `{"kind":"relevance"}`, the default, or `{"kind":"price","currencyCode":"eur","direction":"asc"}`.
- `page` and `pageSize` work as in [pagination](#pagination), and `page` times `pageSize` is at most 10,000.

The answer says whether there is a next page with `hasNextPage`. A client must not count the items instead: the products of a store deleted a moment ago are left out, so a page before the last one may be short.

A result holds what a shopper may see: the title, subtitle, description, handle, and thumbnail of the product, its lowest price in each currency, and the identifier and name of its store, which `StoreService.FindMany` answers for the whole page in one call. It never holds a draft or a stock code.

## Published products

Anyone reads a published product and its variants, with or without an account, so these operations declare no guard. They read PostgreSQL through the product gRPC service, not the search index, so a shopper sees what a cart accepts at that moment:

| Operation | RPC | Answer |
| --- | --- | --- |
| `GET /v1/stores/{storeId}/published-products` | `StoreService.FindOne`, then `PublishedProductService.FindMany` | 200 `PublishedProductPage`, or 404 `store-not-found` |
| `GET /v1/stores/{storeId}/published-products/{productId}/variants` | `PublishedProductVariantService.FindMany`, and `PublishedProductService.FindOne` when it answers none | 200 `PublishedProductVariantPage`, or 404 `product-not-found` |

- **What is published** is for the product application to decide. A draft and its variants are never in an answer, as if they did not exist, and neither are a stock code, a customs code, or a shipping profile. `isShippable` says whether the product has a shipping profile, because a cart refuses one that has none.
- **The store** of a product comes with its name, which a shopper who is not signed in has no other operation to read. The controller asks for the store first.
- **The options** carry their titles and only the values that the product offers. A variant names its values and its images by identifier.
- **The prices** of a variant are the lowest one in each currency, by the same rule as [product search](./product-search.md) and the cart.
- **Both lists** take `ids`, an [exploded](#query-parameters) list of 1 to 50 identifiers, `page`, and `pageSize`. A client reads one product with `?ids=<id>`.
- **A page has at most 5 products**, because a product at every limit of the product application takes 1.76 MB. Five can still pass the 4 MiB a gRPC client accepts by default, so `ProductHttpContainerModule` builds both clients with a limit of 16 MiB (`publishedProductGrpcClientOptions`).

## Tax class operations

A tax class says what an item is for tax purposes, such as books, and tax rules are written against it. An admin or a manager of the store manages them. Every operation, reads included, declares `@UseGuard(StoreManagerOrAdminUserGuard)` and calls `TaxClassServiceClient` from `@pimiento/backend-tax-grpc`, bound to `PIMIENTO_HTTP_TAX_GRPC_ADDRESS`:

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/stores/{storeId}/tax-classes` | `CreateMany` with one tax class | 201 `TaxClass` |
| `GET /v1/stores/{storeId}/tax-classes` | `FindMany` | 200 `TaxClassPage` |
| `PATCH /v1/stores/{storeId}/tax-classes/{taxClassId}` | `Update` | 200 `TaxClass` |
| `DELETE /v1/stores/{storeId}/tax-classes/{taxClassId}` | `DeleteMany` with one identifier | 204 |

A tax class has a name of 1 to 128 characters, unique in the store and compared exactly: a used one answers 409 `tax-class-name-already-used`. A tax class that a tax rule names is not deleted, and answers 409 `tax-class-in-use`. A tax class of another store answers 404 `tax-class-not-found`, on an update as on a deletion.

The list is ordered by name, then by identifier, and takes `nameLike`, `ids`, `page`, and `pageSize`. A `nameLike` needs at least 3 characters once trimmed, because a trigram index over the store and the name (`TaxClass_store_id_name_trgm_idx`) serves it.

## Tax operations

The other tax entities of a store have the same guard and the same shape of operations, over the other services of the tax contract:

| Path | Service | Schema |
| --- | --- | --- |
| `/v1/stores/{storeId}/tax-zones` | `TaxZoneService` | `TaxZone` |
| `/v1/stores/{storeId}/taxes` | `TaxService` | `Tax` |
| `/v1/stores/{storeId}/taxes/{taxId}/tax-rules` | `TaxRuleService` | `TaxRule` |
| `/v1/stores/{storeId}/tax-requirements` | `TaxRequirementService` | `TaxRequirement` |

`POST` creates one with `CreateMany`, `GET` reads a page with `FindMany`, and `PATCH` and `DELETE` on `/{id}` call `Update` and `DeleteMany`. A creation answers 201 and an update 200, both with the whole entity, where a property that is not set is `null`.

- **Lists** take `ids`, `page`, and `pageSize`. Tax zones, taxes, and tax requirements also take `nameLike`, with at least 3 characters once trimmed, and are ordered by name, then by identifier. Tax rules are ordered by rank, the order they are read in.
- **An update** changes only the fields it sends, and replaces a list or an object whole: areas, relations, steps, `match`, `treatment`, and `validity`. The `scope` of a tax and of a tax requirement never changes, so an update with one answers 400 `invalid-request`.
- **A tax rule belongs to the tax of its path.** An update or a deletion sends that tax as `tax_id`, so a tax rule of another tax answers 404 `tax-rule-not-found`. The list of an unknown tax answers 404 `tax-not-found`, as [missing parents](#missing-parents) describes.
- **What a body names must be of the store.** A tax zone, tax, tax class, or tax requirement of another store answers the same 404 as an unknown one.
- **Conflicts** answer 409 and change nothing: the deletion of an entity that another one names (`tax-zone-in-use`, `tax-in-use`, `tax-requirement-in-use`), a rank another tax rule of the tax has (`tax-rule-rank-already-used`), and relations that go round in a circle (`tax-relation-cycle`). Deleting a tax deletes its tax rules.

A rate or an amount is a `TaxDecimal`, `{ decimals, value }`, both integers, so no value goes through a binary fraction: 5.2% is the rate 0.052, `{ "decimals": 3, "value": 52 }`. The builders in `taxes/adapter/http/calculations` map the HTTP enums and unions to the protobuf ones.

`TaxCalculationService` has no operation, so the reasons of `tax.tax.v1` that only a calculation causes map to no code.

## Cart operations

A signed-in user has carts, at most one of them open in each store. Every operation declares `@UseGuard(AuthenticatedUserGuard)`, then asks auth for the user of the access token with `findAuthenticatedUserId`, and sends that user to the cart gRPC service. It never takes a user from the request. A cart of another user answers 404 `cart-not-found`, and an admin or a store manager has no more access than anyone else.

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/carts` | `StoreService.FindOne`, then `CartService.Create` | 201 `Cart`, or 404 `store-not-found` |
| `GET /v1/carts` | `CartService.FindMany`, then `StoreService.FindMany` for the stores of the page | 200 `CartPage` |
| `PATCH /v1/carts/{cartId}` | `Update` | 204 |
| `POST /v1/carts/{cartId}/items` | `AddItems` with one item | 204 |
| `PATCH /v1/carts/{cartId}/items/{cartItemId}` | `UpdateItem` | 204 |
| `DELETE /v1/carts/{cartId}/items/{cartItemId}` | `DeleteItem` | 204 |
| `GET /v1/carts/{cartId}/shipping-options` | `CartShippingOptionService.FindMany` | 200 `CartShippingOptionPage` |
| `POST /v1/carts/{cartId}/shipping-methods` | `AddShippingMethod` | 204 |
| `DELETE /v1/carts/{cartId}/shipping-methods/{cartShippingMethodId}` | `DeleteShippingMethod` | 204 |

- **The country gives the currency.** A cart names a store and a country, and the price region of the store that has the country gives it its currency. A country without one answers 409 `country-not-served`.
- **An open cart is read live.** Its prices, taxes, titles, amounts, and `issues` are the current ones. An issue, on the cart, an item, or a shipping method, says what keeps the cart from being completed. An amount that is not known is `null`, and so is each sum with it. A write answers no body, so a client reads the cart after it.
- **The store** of a cart is its identifier and its current name, which the controller asks the store service for: once for a page, and before a creation, so an unknown store creates nothing and nothing can fail once the cart is stored. A cart whose store was deleted a moment ago stays in its page with `null` as the name, until the cart service deletes it. So a full page still says that there can be another one.
- **An update** changes only what it sends. An address is replaced whole, `null` clears it, and the shipping address must be in the country of the cart, or the update answers 409 `cart-country-mismatch`.
- **An item** names a product variant, never a product. Adding one that the cart already has adds to its quantity. An addition can name the `countryCode` whose prices the user saw. It is then refused with 409 `cart-country-changed` when the cart is for another country at the moment the item is stored. A cart holds at most 100 items of 999 units, or it answers 409 `cart-limit-reached`.
- **A shipping method** comes from a shipping option the cart can use, and replaces the one of the same shipping profile.
- **The taxes** of a cart are known once it has no other issue, so an address and a shipping method for every item. Until then `taxes` and `total` are `null`, and the subtotals are not. `total` is what the user pays, and it is not the sum of the subtotals: a tax that `isIncluded` is in them already, another one is added, and one with the effect `withhold` is taken off. `taxes` leaves out the ones that change no amount, such as an exemption. `address-incomplete` is for the user to fix, mostly with a postal code, and `taxes-unknown` for the store. When the tax service cannot be reached, the answer is 503 `service-unavailable`, never a cart without its taxes.
- **The list** is ordered from the newest and takes `ids` and `storeIds`, both [exploded](#query-parameters), `isCompleted`, `page`, and `pageSize`. A client reads its open cart in a store with `?storeIds=<id>&isCompleted=false`. Each cart carries its items, so a page has at most 10 carts. An answer can still pass the 4 MiB a gRPC client accepts by default, so `CartHttpContainerModule` builds its clients with a limit of 16 MiB (`cartGrpcClientOptions`).
- **No stock code** is ever answered. The cart gRPC service has the one of a completed cart, and `buildHttpCart` leaves it out.

No operation completes a cart. `Complete` of `CartService` is internal until a checkout has the user's agreement to the amount, and lint forbids calling `complete` in the HTTP service. The change that adds a checkout removes that rule.

## Roles

The HTTP service never takes a role from a request and never exposes an operation that grants one. In auth, self-service sign-up always creates a member. Admins are created only through the internal gRPC service. The HTTP service may call `UserService` of the auth contract, such as `FindMany`, `FindOne`, and `DeleteMany`, but never `CreateWithPassword` or `CreateWithOAuthIdentity`, which create a user with the roles the caller chooses. Lint forbids calling `createWithPassword` or `createWithOAuthIdentity` in the HTTP service.

The listen address, the trusted proxy hops, the allowed origins, the forwarding secrets, and the address of each gRPC service it calls come from the `PIMIENTO_HTTP_*` environment variables, which belong to the service rather than to any application. `PIMIENTO_HTTP_AUTH_GRPC_ADDRESS`, `PIMIENTO_HTTP_CART_GRPC_ADDRESS`, `PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS`, `PIMIENTO_HTTP_PRICE_GRPC_ADDRESS`, `PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS`, `PIMIENTO_HTTP_STORE_GRPC_ADDRESS`, and `PIMIENTO_HTTP_TAX_GRPC_ADDRESS` are gRPC targets such as `127.0.0.1:50054` or `dns:///store-grpc.internal:50054`. The port is required, and `.env.example` sets 20021. With `PIMIENTO_HTTP_TRUST_PROXY_HOPS` above 0, every trusted proxy must append to `x-forwarded-for`, and the service must be reachable only from the last proxy, or a client could choose the address its attempts are counted under.

## Forwarded client address

A trusted server that calls the API for a browser, such as the storefront signing a shopper in, names the browser's address in `pimiento-client-address` and proves it is trusted with `pimiento-forwarding-secret`. `PIMIENTO_HTTP_FORWARDING_SECRETS` lists the accepted secrets, separated by commas: none, one, or two during a rotation. Each is at least 32 visible ASCII characters other than a comma, and each is compared in constant time. A request that carries `pimiento-client-address` without an accepted secret, or with a value that is not an IP address, is refused with 400 `invalid-request`, so a misconfigured caller fails loudly instead of being counted under its own address. Browsers cannot send either header, because the CORS preflight allows only `authorization` and `content-type`. Never give a secret to a browser.

To rotate the secret without failed sign-ins:

1. Add the new secret to the HTTP service, after the old one: `PIMIENTO_HTTP_FORWARDING_SECRETS=<old>,<new>`. Deploy it.
2. Give the storefront the new secret in `PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET`. Deploy it.
3. Remove the old secret from the HTTP service. Deploy it.

`start` runs the service. `start:dev` also starts its dev dependencies from `packages/backend/tools/docker`. Turbo cannot make one persistent task depend on another, so the gRPC services the gateway calls are not started for it: run `pnpm run start:dev` from the repository root, which starts every service.
