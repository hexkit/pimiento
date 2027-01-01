# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- A product variant belongs to a product and has a price set. The product has a status and at most one shipping profile. Nobody announces a deleted variant: the product application publishes an update of its product.
- A price set can have several prices in one currency, or none. Product search uses the lowest.
- A price region gives a group of countries of a store one currency, and a country is in at most one price region of a store.
- A shipping option belongs to one shipping profile and one service zone, and has a price set. The service zone filter already matches an address against the geo zones.

## Goals / Non-Goals

**Goals:**

- The database enforces one open cart for each user and store, on any number of instances.
- One set of rules decides both what a cart shows as wrong and what stops its completion.
- Nothing about an open cart can be stale.

**Non-Goals:**

- Reading a cart while the product, price, or fulfillment service is down.
- Knowing which products are digital. Pimiento has no such concept, so every item needs shipping.

## Decisions

### What is kept from Medusa

| Medusa | Here |
| --- | --- |
| `Cart.customer_id` | `user_id`, required. Pimiento has users and no customers. |
| `Cart.sales_channel_id` | `store_id`, required |
| `Cart.region_id` | `country_code`. The country leads to the price region. |
| `Cart.currency_code` | Read live from the price region, and stored on completion |
| `Cart.completed_at` | Same |
| `Cart.email` | Left out. The user has a verified email in auth. |
| `Cart.shipping_address`, `billing_address` | Same, in `CartAddress` |
| `Cart.locale`, `metadata` | Left out |
| `LineItem.variant_id`, `quantity` | `product_variant_id` and `quantity`, required |
| `LineItem.product_id` and its copied product fields | `product_id`, the two titles, the thumbnail, and the SKU. The other fields are left out. |
| `LineItem.unit_price` | Read live, and stored on completion |
| `LineItem.compare_at_unit_price`, `is_custom_price`, `is_discountable`, `is_giftcard`, `is_tax_inclusive`, `requires_shipping` | Left out, because the concepts behind them do not exist |
| `ShippingMethod.shipping_option_id`, `name`, `amount` | Same. The amount is read live, and stored on completion. |
| `LineItemTaxLine`, `ShippingMethodTaxLine` | Left out until taxes are calculated |
| `CreditLine` and both adjustments | Left out |

### Model

```prisma
model Cart {
  id              String               @id @default(uuid()) @db.Uuid
  store_id        String               @db.Uuid
  store           StoreEntityRef       @relation(fields: [store_id], references: [id], onDelete: Cascade)
  user_id         String               @db.Uuid
  user            UserEntityRef        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  country_code    String               @db.VarChar(2)
  /// Set when the cart is completed.
  currency_code   String?              @db.VarChar(32)
  /// Set when the cart is completed: the decimals its amounts are rounded to.
  currency_digits Int?
  /// Grows with every change, so a write based on an older read is refused.
  version         Int                  @default(0)
  completed_at    DateTime?
  addresses       CartAddress[]
  items           CartItem[]
  shippingMethods CartShippingMethod[]
  created_at      DateTime             @default(now())
  updated_at      DateTime             @updatedAt

  @@unique([store_id, user_id], map: "Cart_store_id_user_id_open_key", where: raw("completed_at IS NULL"))
  @@index([store_id])
  @@index([user_id, created_at, id])
}

model CartItem {
  id                  String   @id @default(uuid()) @db.Uuid
  cart_id             String   @db.Uuid
  cart                Cart     @relation(fields: [cart_id], references: [id], onDelete: Cascade)
  product_id          String   @db.Uuid
  product_variant_id  String   @db.Uuid
  quantity            Int
  product_title       String
  variant_title       String
  thumbnail           String?
  /// Set when the cart is completed, if the product variant has one.
  sku                 String?
  /// Set when the cart is completed.
  shipping_profile_id String?  @db.Uuid
  /// Set when the cart is completed.
  unit_price_value    BigInt?
  unit_price_decimals Int?
  created_at          DateTime @default(now())
  updated_at          DateTime @updatedAt

  @@unique([cart_id, product_variant_id])
}

model CartShippingMethod {
  id                  String   @id @default(uuid()) @db.Uuid
  cart_id             String   @db.Uuid
  cart                Cart     @relation(fields: [cart_id], references: [id], onDelete: Cascade)
  shipping_option_id  String   @db.Uuid
  shipping_profile_id String   @db.Uuid
  name                String
  /// Set when the cart is completed.
  amount_value        BigInt?
  amount_decimals     Int?
  created_at          DateTime @default(now())
  updated_at          DateTime @updatedAt

  @@unique([cart_id, shipping_profile_id])
}
```

`CartAddress` has a `cart_id`, a `type` that is `shipping` or `billing`, unique together, and the fields of an address: first name, last name, company, two address lines, postal code, city, province code, country code, and phone, with the limits the `cart` spec gives. A cart without a billing address is billed to its shipping address. The two are not copied, so changing one never leaves an old copy in the other.

The partial unique index needs the `partialIndexes` preview feature of Prisma, which the pinned 7.10.1 accepts. `StoreEntityRef`, `UserEntityRef`, and their tombstones follow [entity references](../../../docs/architecture/backend/entity-references.md).

### One open cart is a unique index

Two requests that create a cart at once can reach two instances. A check before the write would let both through. The partial unique index over the store and the user, only for carts without a completion date, lets one through and refuses the other with `CART_ALREADY_OPEN`. Alternative considered: answering the open cart instead of a failure. It would hide that the country sent was ignored.

### Product variants have no entity reference

An entity reference is for a row that goes away with what it points at, or loses its pointer. A line item must do neither. It has to stay and say that its product variant is gone, because that is what stops the completion. So `product_variant_id` is a plain column, and the product service is asked every time. The same goes for `shipping_option_id`.

A reference would also need product and fulfillment to publish events they do not have, and could be stale: a lost deletion event would let a cart with a missing product variant be completed. Stores and users do get references, because a cart means nothing without them.

### The cart is resolved on every read

The persistence port answers the plain `Cart`. `CartFindQueryHandler` turns the page it reads into `ResolvedCart`, which extends it with prices, subtotals, and issues, as `ClassifiedProduct` does with tax classes:

1. Product variants by identifier and store, shipping options by identifier and store, and price region countries by country and store.
2. The products of those variants, the service zones that cover each shipping address, and the price regions of those countries, which carry their store and currency.
3. The prices of every price set, and the currencies of those price regions, for their decimals.

Each step asks for the whole page at once, except for the service zones, which need one call for each distinct store and address. A completed cart needs no call, and an open cart without items and shipping methods needs only its price region and currency. A caller that computes an empty list of identifiers does not call, because an empty filter would match everything.

A gRPC client refuses an answer above 4 MiB, so each adapter asks in batches, as `PriceDirectoryGrpcAdapter` of the product application does, and runs 4 of them at once. The size of a batch comes from the largest entity its owner accepts: 8 products of up to 460 KB, 250 product variants of up to 14 KB, and 500 price sets, shipping options, or service zones. Those sizes count three bytes for each character of a URL, which may be non-ASCII.

The cart service has the same limit for its own answer. A full cart can take 900 KB, most of it thumbnails, so a page has at most 10 carts, a query without a pagination answers the first page, as in `IndexedProductFindQuery`, and the clients of `CartService` receive up to 16 MiB with the `grpc.max_receive_message_length` channel option.

The HTTP service waits 5 seconds for the cart service. Every handler that asks other services therefore sets one deadline, 4 seconds after it starts, and passes it to each output port, which gives a call only the time that is left. When it passes, the handler fails with the reason of the service it was waiting for and writes nothing. The deadline holds for the write too: its transaction gets the time that is left, both to start and to run, checks the deadline again before it commits, and fails with `CART_DATABASE_UNAVAILABLE` when it has passed. A write that waits for a connection or for the lock of its cart is then rolled back. Without the deadline, a batch could go on, and an item be stored, long after the caller was told that the request failed.

A pure function, `resolveCart` in `carts/domain/calculations`, applies the rules. The handler of the completion uses the same function on the same data, so what a cart shows and what completion refuses cannot disagree.

| Where | Issue | When |
| --- | --- | --- |
| Item | `PRODUCT_VARIANT_NOT_FOUND` | The store has no such product variant any more |
| Item | `PRODUCT_NOT_PUBLISHED` | Its product is not published |
| Item | `PRICE_NOT_FOUND` | The cart has a currency, and it has no price in it |
| Item | `SHIPPING_PROFILE_NOT_FOUND` | Its product has no shipping profile, so nothing can send it |
| Item | `SHIPPING_METHOD_MISSING` | The cart has no shipping method for its shipping profile |
| Shipping method | `SHIPPING_OPTION_NOT_FOUND` | The store has no such shipping option any more |
| Shipping method | `SHIPPING_ADDRESS_NOT_COVERED` | Its service zone does not cover the shipping address, or there is no address |
| Shipping method | `SHIPPING_PROFILE_NOT_USED` | No item has its shipping profile |
| Shipping method | `PRICE_NOT_FOUND` | The cart has a currency, and it has no price in it |
| Cart | `COUNTRY_NOT_SERVED` | No price region of the store has its country any more, so it has no currency |
| Cart | `NO_ITEMS` | It has no items |
| Cart | `SHIPPING_ADDRESS_MISSING` | It has items and no shipping address |
| Cart | `AMOUNT_TOO_LARGE` | A subtotal or the sum is above 9007199254740991, the largest value the HTTP API can carry. It is not set then. |

Issues replace clean-up. When a shopper changes the address or removes an item, the shipping methods stay and say what no longer fits. Medusa instead refreshes the cart in each workflow that changes it, and here most changes happen in other services, which know nothing about carts.

An item keeps the product, the titles, and the thumbnail it had when it was added, and a shipping method its name, only so that a cart can still show what is gone. The current ones are answered while the product is published and the shipping option exists.

Each item answers its shipping profile, as shipping methods and shipping options do. A page can then group the items by how they are sent and say which group still needs a shipping method, and a later tax calculation or order knows which delivery an item goes with, in a completed cart too.

A store that takes a product back to draft no longer shows it to shoppers, so a cart must not either. An item whose product is not published answers what it kept, with no price, and counts for no shipping profile, exactly like one whose product variant is gone. The thumbnail is the one of the product variant, or else of the product, or else its first image.

### Prices are read, then fixed

The unit price is the lowest price of the price set in the currency of the cart, as in product search. An item answers its unit price and its subtotal. A cart answers the subtotal of its items, the subtotal of its shipping methods, and their sum. A subtotal is not set while an amount in it is missing, so a cart never shows a sum that leaves something out. A cart with a currency and nothing in it has subtotals of zero.

A price can have more decimals than its currency, such as 1.459 for a liter, but nobody can pay a fraction of a cent, and the tax service refuses a line amount that has one. So the subtotal of each item, which is its unit price times its quantity, and the amount of each shipping method are rounded to the `decimal_digits` of the currency, with halves up. The subtotals of the cart add those rounded amounts, so what a user can add up by hand is what the cart says. The unit price is answered as the store wrote it. `resolveCart` calculates with `bigint` and never with floating-point numbers.

Alternative considered: copying the price when the item is added, as Medusa does. An open cart can live for weeks, and every price change would need a refresh or show an old price.

Completion stores the currency, the unit prices, the amounts, the decimals of the currency, and the current titles, thumbnails, SKUs, shipping profiles, and names. A completed cart is then a record, and does not change when a product does. It has to keep all that a page of past purchases or an order needs, because a deleted product variant cannot be asked afterwards. The gRPC contract answers the SKU of a completed cart only, and the HTTP API leaves it out, as product search does.

### The user agrees to an amount

Live prices can change between the moment a user sees a cart and the moment it is completed. `Complete` therefore takes `expected_amount`, the sum the user saw with its currency, and fails with `CART_AMOUNT_CHANGED` when the cart now has another one. The caller shows the cart again and asks again. Amounts are compared by value, so 10.5 is 10.50. A lower amount is refused too: a payment already prepared for the old one would not match. When a cart has issues, `CART_NOT_COMPLETABLE` comes first.

### The country decides the currency

The currency of an open cart is the one of the price region of its store that has its country, read every time like the prices. Creating a cart, or changing its country, to one in no price region is refused with `COUNTRY_NOT_SERVED`. `PriceRegionCountryFindFilters` gains `country_codes` and `store_ids`, which the unique index over the store and the country serves, and `PriceRegionService.FindMany` then answers the currency.

Alternative considered: storing the currency with the country. When the store gives the region another currency, the prices in the old one may disappear. The user could not add anything, nor open another cart, and a cart for a country the store no longer serves could still be completed. A cart in a country that is no longer served instead has the issue `COUNTRY_NOT_SERVED` and no currency, and the user can change its country. Until then, adding an item or a shipping method fails with `COUNTRY_NOT_SERVED` too, so nobody reads that a product has no price when the country is the problem.

The country of the shipping address must be the country of the cart. Otherwise a shopper could buy at the prices of one country and ship to another. One update can change both, and one that would leave them different is refused with `CART_COUNTRY_MISMATCH`. Nothing is changed silently. The billing address can be in any country.

### One shipping method for each shipping profile

A shipping option sends the items of its shipping profile, so a cart needs exactly one for each profile among its items. Choosing another one for the same profile replaces it, and a unique index enforces that. A cart with books and furniture has two shipping methods, which can leave from two stock locations, as `add-stock-locations` describes.

A product variant whose product has no shipping profile is refused when it is added, with `PRODUCT_VARIANT_NOT_SHIPPABLE`, because its cart could never be completed. The issue `SHIPPING_PROFILE_NOT_FOUND` is for a product that loses it later.

A shopper chooses from `CartShippingOptionService.FindMany`: the shipping options of the store whose profile an item needs, whose service zone covers the shipping address, and that have a price in the currency. A cart without a shipping address has none. It is an entity of its own with one find query, so it has its own service and input port, and no persistence port. Adding a shipping method applies the same rules. A completed cart has none.

`CartShippingOptionFindFilters` names exactly one cart and its user, both required, because an option only exists for a cart: the same shipping option can fit one and not another. They are not lists, unlike other filters over identifiers, and `grpc.md` records that exception. A query that leaves one out is `INVALID_CART_QUERY`, never every option of every cart. A cart of another user has none, like any find whose parent does not exist.

### Addresses that a service zone can match

A geo zone of a province, a city, or a postal code matches only an address with a province code. Without one, a shopper would see no shipping option and no reason. So an address needs a province code when `hasIso3166Subdivisions` says its country has any. The service zones are then asked with the most specific filter the address allows: the postal code when it has one, or else the city, and the country alone when it has no provinces.

Carts are the first to send text that a shopper typed, so service zones change how they match it. A city matches without the spaces around it and ignoring case, so `madrid ` is `Madrid`. Accents and spelling still count. A postal code matches ignoring case, spaces, and hyphens, as in the tax zones, so `EH65DT` is `EH6 5DT`: a geo zone keeps the zip as it was written and, in `normalized_zip`, the form that is compared. PostgreSQL generates `normalized_zip` from the zip, so an instance of the previous version, which still runs during a deployment, cannot store a zip without it. The spaces around the city and the zip of a geo zone are removed when it is stored, and migrations do the same for the ones that exist. A check constraint refuses a city with spaces around it, because nothing would ever match it.

ISO 3166-2 has several levels in some countries, and geo zones and addresses accept all of them. A geo zone of a region therefore covers the provinces inside it: the lookup takes the code of the address and the codes that contain it, such as `M` and `MD` for `ES-M`, from `listIso3166SubdivisionLineage`. The `iso-3166` package places every subdivision of BE, EE, GB, GQ, ID, and IS directly in the country, so `@pimiento/backend-iso-3166` adds the parents it leaves out. The opposite does not hold, because an address that names only a region can be in any of its provinces.

### Concurrent changes

Every write starts with one statement in its transaction: it adds one to `version` where the identifier and the user match and `completed_at` is empty. That locks the row, so changes to one cart run one after another, and a completed cart is refused.

- **Adding an item** that the cart already has adds to its quantity with `ON CONFLICT`. The limits of 100 items and a quantity of 999 are checked in the same transaction. One call takes 1 to 100 entries, and the handler adds up those with the same product variant first, because PostgreSQL refuses an `ON CONFLICT` that touches one row twice.
- **An update of the cart and its completion** decide something from what they read, so their statement also asks for the version they read. When it changed, they fail with `CART_CHANGED`, and the caller reads again.

A product variant deleted between the check of a completion and its commit is not noticed: two services share no transaction. The time between them is one database write, and whatever takes the order will have to check stock anyway.

### Contract

`@pimiento/backend-cart-grpc`, at `packages/backend/apps/cart/cart-grpc`, holds the proto package `cart.cart.v1`:

```proto
service CartService {
  rpc Create(CreateCartRequest) returns (CreateCartResponse);
  rpc FindMany(CartFindQuery) returns (FindManyCartResponse);
  rpc FindOne(CartFindQuery) returns (FindOneCartResponse);
  // The country and the addresses.
  rpc Update(UpdateCartRequest) returns (UpdateCartResponse);
  rpc AddItems(AddCartItemsRequest) returns (AddCartItemsResponse);
  rpc UpdateItem(UpdateCartItemRequest) returns (UpdateCartItemResponse);
  rpc DeleteItem(DeleteCartItemRequest) returns (DeleteCartItemResponse);
  rpc AddShippingMethod(AddCartShippingMethodRequest) returns (AddCartShippingMethodResponse);
  rpc DeleteShippingMethod(DeleteCartShippingMethodRequest) returns (DeleteCartShippingMethodResponse);
  // Internal. No HTTP operation calls it.
  rpc Complete(CompleteCartRequest) returns (CompleteCartResponse);
}

service CartShippingOptionService {
  rpc FindMany(CartShippingOptionFindQuery) returns (FindManyCartShippingOptionResponse);
  rpc FindOne(CartShippingOptionFindQuery) returns (FindOneCartShippingOptionResponse);
}

message CartFindFilters {
  repeated string ids = 1;
  repeated string store_ids = 2;
  repeated string user_ids = 3;
  optional bool is_completed = 4;
}

message CartShippingOptionFindFilters {
  // Required.
  string cart_id = 1;
  // Required. The user of the cart.
  string user_id = 2;
  // Shipping options. An empty list is not set.
  repeated string ids = 3;
}

message CompleteCartRequest {
  string id = 1;
  string user_id = 2;
  // The sum of the cart the user agreed to.
  CartMoney expected_amount = 3;
}

// The amount is value / 10^decimals: 10.50 is the value 1050 with 2 decimals.
message CartMoney {
  string currency_code = 1;
  int64 value = 2;
  int32 decimals = 3;
}
```

- Every write names the cart and the user it expects, and a cart of another user is `CART_NOT_FOUND`. The caller authenticates the user, as the [trust boundary](../../../docs/architecture/backend/grpc.md#trust-boundary) says.
- Items and shipping methods are part of the cart message, because nobody reads them without it.
- `Create` answers the new cart without reading it back. The cart is empty, so its answer needs only its currency, which the input port asks for with `CountryCurrencyFindQuery` before it sends the command, under the same deadline. Nothing can fail once the cart is stored, so a caller never gets a failure for a cart that exists. The command carries the currency, and its handler refuses one without after it checks the store and the user. The other writes answer an empty message. Answering the resolved cart would need three more services after the change is stored, and a failure there would look like a failed write.

| Reason | Status code | HTTP code | HTTP status |
| --- | --- | --- | --- |
| `CART_NOT_FOUND` | `NOT_FOUND` | `cart-not-found` | 404 |
| `CART_ITEM_NOT_FOUND` | `NOT_FOUND` | `cart-item-not-found` | 404 |
| `CART_SHIPPING_METHOD_NOT_FOUND` | `NOT_FOUND` | `cart-shipping-method-not-found` | 404 |
| `STORE_NOT_FOUND` | `NOT_FOUND` | `store-not-found` | 404 |
| `PRODUCT_VARIANT_NOT_FOUND` | `NOT_FOUND` | `product-variant-not-found` | 404 |
| `SHIPPING_OPTION_NOT_FOUND` | `NOT_FOUND` | `shipping-option-not-found` | 404 |
| `CART_ALREADY_OPEN` | `ALREADY_EXISTS` | `cart-already-open` | 409 |
| `CART_ALREADY_COMPLETED` | `FAILED_PRECONDITION` | `cart-already-completed` | 409 |
| `CART_CHANGED` | `ABORTED` | `cart-changed` | 409 |
| `CART_COUNTRY_MISMATCH` | `FAILED_PRECONDITION` | `cart-country-mismatch` | 409 |
| `CART_LIMIT_REACHED` | `FAILED_PRECONDITION` | `cart-limit-reached` | 409 |
| `COUNTRY_NOT_SERVED` | `FAILED_PRECONDITION` | `country-not-served` | 409 |
| `PRODUCT_VARIANT_NOT_PRICED` | `FAILED_PRECONDITION` | `product-variant-not-priced` | 409 |
| `PRODUCT_VARIANT_NOT_SHIPPABLE` | `FAILED_PRECONDITION` | `product-variant-not-shippable` | 409 |
| `SHIPPING_OPTION_NOT_AVAILABLE` | `FAILED_PRECONDITION` | `shipping-option-not-available` | 409 |
| `INVALID_CART`, `INVALID_CART_QUERY` | `INVALID_ARGUMENT` | `invalid-request` | 400 |
| `USER_NOT_FOUND` | `NOT_FOUND` | `authentication-required` | 401 |
| `CART_NOT_COMPLETABLE`, `CART_AMOUNT_CHANGED` | `FAILED_PRECONDITION` | none | |
| `STORE_DIRECTORY_UNAVAILABLE`, `USER_DIRECTORY_UNAVAILABLE`, `PRODUCT_SERVICE_UNAVAILABLE`, `PRICE_SERVICE_UNAVAILABLE`, `FULFILLMENT_SERVICE_UNAVAILABLE`, `CART_DATABASE_UNAVAILABLE` | `UNAVAILABLE` | `service-unavailable` | 503 |

`USER_NOT_FOUND` reaches the HTTP service only when the user is deleted between the authentication and the write, so it answers what the next request would.

### HTTP

Every operation declares `@UseGuard(AuthenticatedUserGuard)`, and the controller asks `Authenticate` for the user of the token, as `GET /v1/users/me` does. It always sends that user, never one from the request.

| Operation | RPC | Answer |
| --- | --- | --- |
| `POST /v1/carts` | `Create` | 201 `Cart` |
| `GET /v1/carts` | `CartService.FindMany` | 200 `CartPage` |
| `PATCH /v1/carts/{cartId}` | `Update` | 204 |
| `POST /v1/carts/{cartId}/items` | `AddItems` with one item | 204 |
| `PATCH /v1/carts/{cartId}/items/{cartItemId}` | `UpdateItem` | 204 |
| `DELETE /v1/carts/{cartId}/items/{cartItemId}` | `DeleteItem` | 204 |
| `GET /v1/carts/{cartId}/shipping-options` | `CartShippingOptionService.FindMany`, then `CartService.FindOne` when it answers none | 200 `CartShippingOptionPage`, or 404 |
| `POST /v1/carts/{cartId}/shipping-methods` | `AddShippingMethod` | 204 |
| `DELETE /v1/carts/{cartId}/shipping-methods/{cartShippingMethodId}` | `DeleteShippingMethod` | 204 |

The paths do not start with a store, unlike the ones of a store manager: a cart belongs to its user, who can have carts in many stores and reads them in one list. The list takes `ids`, `storeIds`, `isCompleted`, `page`, and `pageSize`, newest first. Its `pageSize` is at most 10, and not 50 as in other lists, for the [size of an answer](#the-cart-is-resolved-on-every-read). A client reads its open cart in a store with `?storeIds=<id>&isCompleted=false`.

The list of shipping options follows [missing parents](../../../docs/architecture/backend/http.md#missing-parents): only an empty page asks for the cart, with its identifier and the user, and answers 404 `cart-not-found` when there is none.

`Complete` has no caller yet. The checkout that will call it authenticates the user, sends that user, and has their agreement to the amount. Lint forbids calling `complete` in the HTTP service, as it forbids `createWithPassword`. The change that adds a checkout removes that rule.

### Packages, ports, and configuration

`src/` of the application has the features `carts`, `cartShippingOptions`, `productCatalog`, `prices`, `fulfillment`, `storeDirectory`, `userDirectory`, `storeEntityRefs`, `userEntityRefs`, `env`, `prisma`, and `uuid`. `productCatalog`, `prices`, and `fulfillment` each have an output port and a gRPC adapter over the clients of one contract package, with [the deadline of the handler](#the-cart-is-resolved-on-every-read).

| Service | gRPC | Metrics | Variables |
| --- | --- | --- | --- |
| `cart-grcp` | 50057 | 9476 | `PIMIENTO_CART_DATABASE_URL`, `PIMIENTO_CART_GRPC_HOST`, `PIMIENTO_CART_GRPC_PORT`, and `PIMIENTO_CART_{AUTH,FULFILLMENT,PRICE,PRODUCT,STORE}_GRPC_ADDRESS` |
| `cart-amqp` | None | 9477 | `PIMIENTO_AMQP_URL`, `PIMIENTO_CART_DATABASE_URL` |

The listener consumes `cart.stores.events` and `cart.users.events`. The cart application publishes no events, because nothing consumes them, so `cart-grcp` needs no broker.

### What taxes still need

`CalculateTaxesRequest` is one call for each cart, with a delivery for each shipping method:

| Field | Source |
| --- | --- |
| `items` and their `tax_class_id` | The items, and the effective tax class of their product |
| `deliveries.origin` | The stock location of the fulfillment set of the shipping option, once `add-stock-locations` is in place |
| `deliveries.destination`, `buyer.address` | The shipping and the billing address of the cart |
| `charges` | The shipping methods. A shipping option has no tax class, so only general rules match. |
| `items.amount`, `charges.amount` | The rounded subtotal of each item, and the rounded amount of each shipping method |
| `items.delivery_id` | The shipping method with the shipping profile of the item |
| `currency_code`, `currency_decimals` | The currency of the cart and its decimals |
| `taxable_on` | The day of the calculation, in the time zone the change that calculates taxes chooses |
| `amount_includes_tax` | Missing. No price says whether it includes tax. |
| `seller_address` | Missing. Stores have no address. Only some rules need it. |
| `buyer.kind`, `requirement_answers` | Missing. Nobody asks the shopper yet. |

Of the missing ones, `amount_includes_tax` is the only one that every calculation needs, so it is the next decision.

## Risks / Trade-offs

- [Reading an open cart depends on three services] → Accepted for prices that are never stale. The read answers 503, and nothing is lost.
- [Adding an item is not idempotent, so a retry after a timeout can add twice] → The deadline of the handler ends before the one of its caller, so only a lost answer leaves a doubt, and the client then reads the cart. Setting a quantity is idempotent.
- [A city that is spelled differently, such as without its accents, or an address that names only a region, matches no narrower geo zone] → The shopper sees no shipping option, and never a wrong one. A page that asks for an address should offer the provinces to choose from.
- [A page of 10 carts with 100 different products each needs 125 batches of products] → 4 run at once, which leaves about 120 milliseconds for each round of them. Only a user with full carts in many stores gets there, and a smaller page works. A full cart alone needs 13.
- [A product that loses its shipping profile blocks the carts that have it] → Intended: nobody could send it. Digital products need a concept of their own first.
- [Open carts that nobody uses keep names, addresses, and phone numbers] → A user can clear them, and deleting the user deletes them. A rule that expires old carts has to come before real users do, as a change of its own.
- [Deleting a user or a store deletes its carts, completed ones too] → Right for addresses, which are personal data. The change that adds orders decides what an order keeps.
- [`Complete` has no caller yet] → It is the only place where the rule about missing product variants can be enforced and tested.

## Migration Plan

1. Load the broker definitions with the two queues.
2. Deploy price, with its new filters.
3. Create the `pimiento_cart` database, and deploy the cart listener and the cart gRPC service.
4. Deploy the HTTP service.

Everything is additive, except that service zones cover more addresses than before. Deploy fulfillment, with its migration, before the cart service. Rolling back the HTTP service removes the operations and leaves the carts in place.
