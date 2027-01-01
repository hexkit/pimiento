# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- `IndexedProductService` reads the search index. It holds no variants, options, or images, and it follows a change a moment later.
- `ProductService` and `ProductVariantService` read PostgreSQL, drafts included. Their HTTP operations need a manager of the store.
- A product names its options and values by identifier only. The titles are in `ProductOptionService`.
- A price set can have several prices in one currency. Search and the cart both use the lowest. `findLowestPrices` in the product application is that rule.
- A cart is made for a country, and its price region gives the currency. Only a manager can read price regions.
- Only a signed-in user can read a store. Product search answers the name of the store of each result, which the HTTP service asks the store service for.

## Goals / Non-Goals

**Goals:**

- What the page shows is what a cart accepts: the same variants, at the same prices.
- No draft, stock code, customs code, or price region ever reaches a shopper.

**Non-Goals:**

- Serving the page while the product or the price service is down.

## Decisions

### The product application decides what a shopper sees

A published product and its variant are read models of the product application, each with one find query and its own protobuf service, as `IndexedProduct` is:

| Service | Answers |
| --- | --- |
| `PublishedProductService.FindMany`, `FindOne` | `PublishedProduct`: identifier, store, title, subtitle, description, handle, thumbnail, images, options with their titles and the values the product offers, and `is_shippable` |
| `PublishedProductVariantService.FindMany`, `FindOne` | `PublishedProductVariant`: identifier, product, title, option value identifiers, image identifiers, thumbnail, and the lowest price in each currency |

`PublishedProductFindFilters` has `ids` and `store_ids`. `PublishedProductVariantFindFilters` has `ids`, `product_ids`, and `store_ids`. Neither has a status: a product that is not published is never in the answer, and neither are its variants.

There is no new persistence port. The query handlers read `ProductPersistenceOutputPort`, `ProductVariantPersistenceOutputPort`, and `ProductOptionPersistenceOutputPort`, and ask for prices through the output port that the index already uses. `ProductFindFilters` has the status of a product. `ProductVariantFindFilters` gains it, as `productStatuses`, with a block in its builder, so the database pages only the variants of published products. Dropping the others from a page that was already read would leave it short, or empty with more behind it. `findLowestPrices` moves from `indexedProducts` to a shared `prices` folder of the domain, so search and the page cannot disagree.

Alternatives considered:

- **The HTTP service puts it together** from the four services it can already call. It would then hold the rules for what is published and which price counts, in a service that owns none.
- **The search index answers.** It would need every variant and every image, and a page opened from a link could show a product that was taken back a moment ago. The cart reads live, so the page does too.

### A product that cannot be sent says so

A product without a shipping profile can be published, but a cart refuses it. `is_shippable` lets the page say that the product cannot be ordered, without showing the shipping profile.

### HTTP

Three public operations, without a guard:

| Operation | RPC | Answer |
| --- | --- | --- |
| `GET /v1/stores/{storeId}/published-products` | `StoreService.FindOne`, then `PublishedProductService.FindMany` | 200 `PublishedProductPage` |
| `GET /v1/stores/{storeId}/published-products/{productId}/variants` | `PublishedProductVariantService.FindMany`, and `PublishedProductService.FindOne` when it answers none | 200 `PublishedProductVariantPage`, or 404 |
| `GET /v1/stores/{storeId}/countries` | `PriceRegionCountryService.FindMany`, then `PriceRegionService.FindMany` and `CurrencyService.FindMany` | 200 `StoreCountryPage` |

- Each takes `page` and `pageSize`. The first two take `ids`, and the last one `countryCodes`, both [exploded](../../../docs/architecture/backend/http.md#query-parameters). A client reads one product with `?ids=`.
- A published product answers its `store`, with the identifier and the name, in the same shape as a search result. A shopper who is not signed in has no other way to learn the name. The HTTP service asks for the store first, as the search in one store does, so an unknown one is 404 `store-not-found`. The product application answers only the identifier.
- Every empty page of variants asks for the product, as [missing parents](../../../docs/architecture/backend/http.md#missing-parents) describes, and not only the first one. A product that is missing or not published is 404 `product-not-found` on any page, and a page past the last variant of a published one is 200 and empty. An empty page of countries asks for the store in the same way.
- The titles of the offered values make a published product large: 25 options with 100 values each, of 128 characters that take up to 4 bytes, are 1.4 MB. With 50 images and the description, a product at every limit takes 1.76 MB. So a page has at most 5, which is also the default, and 8.8 MB, and the clients of the product read services receive up to 16 MiB, like the clients of the cart. Ten would be 17.6 MB, which a client with that limit refuses. Nothing needs a larger page: the product page reads one product.
- A variant carries `prices`, in the same shape as a search result. The client shows the one in the currency of its country.
- A `StoreCountry` is a `countryCode` and its `Currency`. It does not name the price region, because that is how the store organizes itself.

The countries are ordered by code. `PriceRegionCountryFindQuery` gains a pagination. A country is in at most one price region of a store, so a page never repeats one. A price region deleted while the page is read takes its countries out of it, so a page before the last one may be short. `StoreCountryPage` therefore has `hasNextPage`, as the page of a product search does, from the countries that were read and not from the ones that are left.

### The country of the shopper

Prices need a country before there is a cart, and before there is an account. The storefront keeps it in a cookie of its own, `pimiento_country`, with `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and a life of one year. A Server Action sets it. It holds a country code and nothing about the shopper, and no rule depends on it: a cart checks its country itself. So it may live in the browser, unlike a session.

The page uses, in order:

1. The country of the cookie, when the store serves it.
2. The only country of the store, when it has one.
3. No country. The page then shows no price and asks for one.

When the cookie names a country that the store does not serve, the page says so and offers the ones it serves. Choosing one there replaces the cookie. Alternative considered: guessing the country from the address of the shopper. It needs a location database, and a wrong guess shows wrong prices without anyone having chosen them.

### The page

`/stores/[storeId]/products/[productId]`, rendered on the server from the three operations, in parallel. The path has identifiers, not handles: a store has no handle, and the handle of a product can change, which would break links. Handles can come with a redirect later.

- The options are groups of radio buttons. The client component finds the variant that has exactly the chosen values. A value that no variant has with the other chosen ones stays visible and is marked as unavailable, so a shopper sees that it exists.
- A product with one variant shows it without a choice. When its options cannot tell the variants apart, because it has none or because a variant has no value yet for an option added later, the titles of the variants are the choice.
- The chosen variant is in the address as `?variant=`, so a link opens the same one. An unknown one counts as none.
- The price is the one of the chosen variant in the currency of the country. Before a choice, it is `From` the lowest. A variant without one says that it is not sold in that country.
- Choosing a variant shows its own images first.

The client component keeps only the identifier of the chosen variant and finds it among the current ones, so its price follows when the server renders the page again.

Every variant is read with `readEveryHttpApiPage`, and so is every country, which follows `hasNextPage` when a page has one. An unpublished or unknown product answers the 404 page.

## Risks / Trade-offs

- [Public reads that ask several services, without a limit for each client] → Like product search today. Every page size is bounded. A cache or a limit in front of the HTTP service is a decision for the whole public API.
- [A store without price regions shows products and no prices] → The page says that the store does not deliver anywhere yet, which is true.
- [A product with hundreds of variants takes several requests] → Each page has 50 variants. The server makes them, not the browser.

## Migration Plan

Deploy price and product, then the HTTP service, then the storefront. Everything is additive, so each can be rolled back alone in the opposite order.
