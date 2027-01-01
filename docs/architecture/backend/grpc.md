# gRPC

A gRPC service is a driving adapter. It calls an input port from the application package. It does not use the command bus, the query bus, or an event bus. It uses the application package for domain types, application models, and container modules. It also loads the container modules of every library with infrastructure the application uses, such as the mail library's environment and SMTP modules, and validates that library's environment at start-up. It does not own domain models or persistence. To reach another application, it calls that application's gRPC service through an output port of the application it drives, as [applications, libraries, and services](./index.md#applications-libraries-and-services) describes.

The protobuf file is the contract. `build` generates the TypeScript from the proto. Do not commit the generated code. The driving gRPC service imports the contract package to implement the server. Another service imports the same package to call the gRPC service, with the generated client, as the [HTTP service](./http.md#calling-grpc-services) does.

## Contract packages

One gRPC service has exactly one contract package, named for the application, never for an entity or a protobuf service. It lives beside the application, at `packages/backend/apps/<name>/<contract>`:

| Service | Contract package | Proto package | Protobuf services |
| --- | --- | --- | --- |
| `@pimiento/backend-auth-grcp` | `@pimiento/backend-auth-user-grpc` (`packages/backend/apps/auth/user-grpc`) | `auth.user.v1` | `UserService`, `AccessTokenService`, `UserSelfService` |
| `@pimiento/backend-cart-grcp` | `@pimiento/backend-cart-grpc` (`packages/backend/apps/cart/cart-grpc`) | `cart.cart.v1` | `CartService`, `CartShippingOptionService` |
| `@pimiento/backend-fulfillment-grcp` | `@pimiento/backend-fulfillment-grpc` (`packages/backend/apps/fulfillment/fulfillment-grpc`) | `fulfillment.fulfillment.v1` | `StockLocationService`, `FulfillmentSetService`, `ServiceZoneService`, `GeoZoneService`, `ShippingProfileService`, `ShippingOptionService` |
| `@pimiento/backend-price-grcp` | `@pimiento/backend-price-currency-grpc` (`packages/backend/apps/price/currency-grpc`) | `price.currency.v1` | `CurrencyService`, `PriceService`, `PriceSetService`, `PriceRegionService`, `PriceRegionCountryService` |
| `@pimiento/backend-product-grcp` | `@pimiento/backend-product-grpc` (`packages/backend/apps/product/product-grpc`) | `product.product.v1` | `ProductService`, `ProductVariantService`, `ProductOptionService`, `ProductCategoryService`, `ProductTagService`, `ProductTypeService`, `IndexedProductService`, `PublishedProductService`, `PublishedProductVariantService` |
| `@pimiento/backend-store-grcp` | `@pimiento/backend-store-store-grpc` (`packages/backend/apps/store/store-grpc`) | `store.store.v1` | `StoreService`, `StoreManagerService` |
| `@pimiento/backend-tax-grcp` | `@pimiento/backend-tax-grpc` (`packages/backend/apps/tax/tax-grpc`) | `tax.tax.v1` | `TaxCalculationService`, `TaxClassService`, `TaxZoneService`, `TaxRequirementService`, `TaxService`, `TaxRuleService` |

A new protobuf service of an existing gRPC service is a new `.proto` file in that service's contract package, in the same proto package, exported from the same `index.ts`. It answers with the package's one reason enum and the service applies its one error filter, as [failures](#failures) describes. A new contract package comes only with a new gRPC service process. A caller of a gRPC service depends on one package for it and binds one address.

The listen address comes from the environment.

## Reads

A protobuf service reads its entity with exactly two RPCs, the same two methods a [persistence port](./hexagonal.md#persistence-ports) has:

| RPC | Takes | Answers |
| --- | --- | --- |
| `FindMany` | `<Entity>FindQuery` | `FindMany<Entity>Response`, every match |
| `FindOne` | the same `<Entity>FindQuery` | `FindOne<Entity>Response`, the first result of `FindMany`, or no entity |

There is no third one. Never add a `Find`, `Get`, `Search`, `List`, or `FindBy<Anything>` RPC: a new way to look an entity up is a new optional filter. The input port behind the service has the same two methods, `findMany` and `findOne`.

```proto
service StoreService {
  rpc FindMany(StoreFindQuery) returns (FindManyStoreResponse);
  rpc FindOne(StoreFindQuery) returns (FindOneStoreResponse);
}

message StoreFindFilters {
  repeated string ids = 1;
  optional string name_like = 2;
}

message StoreFindQuery {
  StoreFindFilters filters = 1;
  // Every match when unset.
  Pagination pagination = 2;
}

message FindOneStoreResponse {
  // Unset when no store matches.
  Store store = 1;
}
```

- **Filters** hold only conditions, and all the filters that are set must hold. A filter over an identifier is a list.
- **An empty list is not set.** proto3 cannot tell an empty `repeated` field from one the caller left out, so an empty list does not restrict, unlike in an application find query, where it matches nothing. The service turns it into `undefined` with `readRepeatedFilter` from `@pimiento/backend-grpc`. A caller that computes a list of identifiers and ends up with none answers without calling, as `StoreDirectoryGrpcAdapter` does, or it would read everything.
- **Pagination** sits beside `filters`, in the one `Pagination` message of the proto package. A query without it reads every match. A pagination without a page or a page size uses the defaults, 1 and 10. An entity whose list is always read whole, such as a store manager or a currency, has no pagination.
- **No match is not a failure.** `FindMany` answers an empty list and `FindOne` an empty response. `FindOne` without filters answers any entity, so a caller sets at least one.
- **A missing parent is not a failure either.** A find is scoped by filters: the geo zones of a service zone are `FindMany` with `store_ids`, `fulfillment_set_ids`, and `service_zone_ids`, and a service zone of another store has none. A caller that must tell an empty list from a missing parent asks for the parent with `FindOne`, as the [HTTP service](./http.md#missing-parents) does. A write still fails with the reason of the missing parent. A write by identifier may also name the parent it expects: `Update` and `DeleteMany` of `TaxRuleService` take an optional `tax_id`, and answer `TAX_RULE_NOT_FOUND` when the tax rule belongs to another tax.
- **Two filters are required in one place.** Whether a shipping option fits depends on the cart, so `CartShippingOptionService` answers nothing meaningful without one. Its `filters` name one `cart_id` and one `user_id`, both single and required, and a query without either is refused with `INVALID_CART_QUERY`. Do the same only for an entity that does not exist apart from its parent. A cart the user does not have is still not a failure: it has no shipping options.

An entity that callers read on its own has its own protobuf service, in the same contract package. `GeoZoneService` reads geo zones, while `ServiceZoneService` writes them (`AddGeoZones`, `DeleteGeoZone`), because a geo zone is always written as part of its service zone. `PriceService` reads prices by `price_set_ids`, while `PriceSetService` writes them, and `PriceRegionCountryService` reads the countries of price regions by `region_ids`, while `PriceRegionService` writes them, for the same reason.

A contract message often has the name of an application type, such as `StoreFindQuery`. Rename neither: alias the message where one file imports both, as in `type StoreFindQuery as StoreFindQueryMessage`.

## Failures

A failed RPC answers with a canonical status code, following [Google's error model (AIP-193)](https://google.aip.dev/193). The status code alone does not name the failure: three different failures can all be `INVALID_ARGUMENT`, and a caller that must answer each one differently cannot tell them apart. So every expected failure also carries a `google.rpc.Status` in the `grpc-status-details-bin` trailer, with these details:

- `google.rpc.ErrorInfo`, always. Its `reason` names the failure in `UPPER_SNAKE_CASE`, and its `domain` is the proto package of the service, such as `store.store.v1`.
- `google.rpc.RetryInfo`, when the caller should wait before trying again, such as an attempt limit. Its `retry_delay` is the wait.

The reasons are an enum in the service's proto, so they are part of the contract and versioned with it. Its zero value is `<SERVICE>_ERROR_REASON_UNSPECIFIED`, and each other value is a reason, with a comment naming the status code it comes with. The contract package generates the enum with `stringEnums=true`, so each value is the reason string itself, and exports the domain as `<concept>ErrorDomain`, an alias of the generated `protobufPackage`. The store contract exports `StoreErrorReason` and `storeErrorDomain`. The services of one proto package share one enum and one domain, and the gRPC service applies one error filter to all of them: `UserService`, `AccessTokenService`, and `UserSelfService` all answer with `UserErrorReason` in `auth.user.v1` through `UserGrpcErrorFilter`, `FulfillmentSetService`, `ServiceZoneService`, `GeoZoneService`, `ShippingProfileService`, and `ShippingOptionService` all answer with `FulfillmentErrorReason` in `fulfillment.fulfillment.v1` through `FulfillmentGrpcErrorFilter`, the seven product services all answer with `ProductErrorReason` in `product.product.v1` through `ProductGrpcErrorFilter`, and `CurrencyService`, `PriceService`, `PriceSetService`, `PriceRegionService`, and `PriceRegionCountryService` answer with `PriceErrorReason` in `price.currency.v1` through `PriceGrpcErrorFilter`. A reason that only one protobuf service raises still goes in that one enum.

`@pimiento/backend-grpc` (`packages/backend/libraries/grpc`) holds the wire-compatible `google.rpc` messages and the helpers both sides use:

- `buildGrpcErrorMetadata(code, message, details)` returns the trailer for a `GrpcError`.
- `isGrpcServiceError(error)` and `readGrpcErrorDetails(metadata)` let a caller recognize a failed call and read its domain, reason, and retry delay. `isGrpcServiceError` checks the metadata by its `get` method rather than with `instanceof Metadata`, so it recognizes failures from any copy of `@grpc/grpc-js`, as [type checks](./index.md#type-checks) describes. Details that are missing or cannot be decoded read as `undefined`.
- `callGrpcUnary(method, request, timeoutMilliseconds)` calls a unary RPC of a generated client as a promise, with a deadline.

It also holds `readRepeatedFilter(values)`, which reads a `repeated` filter of a [find query](#reads).

The service's error filter maps each application error to one status code and one reason:

```ts
if (StoreNotFoundError.is(error)) {
  return this.#buildReasonedGrpcError(
    GrpcStatusCode.NOT_FOUND,
    'store not found',
    StoreErrorReason.STORE_NOT_FOUND,
  );
}
```

With many reasons, a filter can keep the mapping in a table of error class, status code, details, and reason instead, matched with each class's static `is`, as `UserGrpcErrorFilter` does. `#buildReasonedGrpcError` builds a `GrpcError` with the status code, the fixed details text, and the metadata from `buildGrpcErrorMetadata`. Any other error is `INTERNAL` with the details `internal error` and no `ErrorInfo`. The filter logs its cause and never sends it.

A new reason is a contract change: add it to the enum and map it in the filter, and every caller that maps reasons gets a type error until it maps the new one too.

## Trust boundary

gRPC services are internal. Only trusted backend processes on the private network call them. A gRPC service does not authenticate its caller, and it does not authorize a call: any process that reaches the port can run every RPC. Never expose a gRPC port to the public internet or to end users.

The calling process owns authentication and authorization. A public-facing process, such as an API gateway or a backend for a frontend, authenticates the end user, decides whether that user may run the operation, and then calls the gRPC service. For example, an RPC that sets a user's password sets it for whatever user id it receives, so the caller first checks that the end user may change that account. A find answers whatever its filters match, so a caller that is allowed on one store always sets `store_ids`.

A spec for a gRPC-exposed concept names the internal caller and says which checks that caller performs before each call.

`start` runs the service. `start:dev` also starts the dev dependencies declared for that service. Those dependencies live in `packages/backend/tools/docker`. After they are up, startup runs the root `db:migrate` task.
