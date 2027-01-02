# Frontend architecture

The storefront is `@pimiento/frontend-web` at `packages/frontend/apps/web`. It is a Next.js App Router application styled with Tailwind CSS. It is the reference for new frontend behavior.

`packages/frontend/apps/*` holds deployable frontend applications. `packages/frontend/libraries/*` is reserved for shared frontend code, such as a component library, once a second application needs it. Unlike `packages/backend/apps`, a frontend app is something that runs: it has `start` and `start:dev`.

## The storefront is a client of the HTTP service

The storefront owns no business rule. Sign-up, sign-in, email verification and password reset are use cases of the auth application, exposed by the public [HTTP service](../backend/http.md). The storefront calls that API, and imports its request and response types from the contract package `@pimiento/backend-http`. It never writes its own copy of a contract type.

The storefront calls the API from two places, and the rule that picks one is:

- **From the browser**, for every operation that needs no session: sign up, verify an email, request a verification mail, request a password reset, reset a password, and the suggestions of the product search. The HTTP service counts attempts per client address, so the call must come from the shopper's own address. The service allows the storefront origin through `PIMIENTO_HTTP_ALLOWED_ORIGINS`.
- **From the storefront server**, for every operation that creates, reads or ends a session: sign in, sign out, and any page that needs the signed-in user. The browser cannot be trusted to say who signed in, so the server calls the API and then stores the session itself. The search results and the [page of a product](#product-page) come from the server too, because their operations count no attempts and the pages need no script to show.

On sign-in the storefront server names the shopper's address in a [forwarded client address](../backend/http.md#forwarded-client-address), so the HTTP service still counts the attempt under the shopper, as [sessions](./sessions.md#shopper-address) describes.

## Source layout

```text
src/
  app/                  Routes only: layouts, pages, error and not-found files.
  <feature>/
    models/             Interfaces, type aliases, error classes, constants.
    calculations/       Pure functions.
    data/               Static data.
    api/                Calls to the public HTTP API that run in the browser or the server.
    server/             Server-only modules: Redis, cookies, environment, server-side API calls.
    actions/            Server Actions ('use server'): the browser's only way into server/.
    components/         React components.
    fixtures/           Fixture classes for tests.
```

The features today are:

| Feature | Responsibility |
| --- | --- |
| `admin` | The `/admin` overview: one card per admin area the user can open, listed in `adminSectionsByRole`, and who can open the administration. |
| `carts` | The [cart](#cart): adding a product to it, the items that wait for a sign-in, and the `/cart` page. |
| `catalog` | The landing page: hero, categories, featured products. Static data for now. |
| `checkout` | The [checkout](#checkout-page) of a cart at `/cart/[cartId]/checkout`: its addresses, its delivery, and a review. |
| `common` | Site chrome and UI primitives: header, footer, logo, panels, buttons, fields, alerts. Also the [country and region fields](#country-and-region-fields). |
| `countries` | The [country of the shopper](#country-of-the-shopper): the cookie that remembers it, the Server Action that sets it, and the choice among the countries of a store. |
| `currencies` | Currency administration under `/admin/currencies`, for admins only: list, create, edit and delete currencies. Its list also feeds the prices of shipping options and product variants, and the currency of price regions. |
| `environment` | Reads and validates the `PIMIENTO_WEB_*` variables at request time. |
| `fulfillment` | Fulfillment administration. The stock locations of a store, under `/admin/stores/[storeId]/stock-locations`: list, search, create and delete them, and change one on its page, with country and region dropdowns. Its fulfillment sets, under `/admin/stores/[storeId]/fulfillment-sets`: list, search, create and delete them, each with a stock location; on a fulfillment set's page, change its stock location, and its service zones; on a service zone's page, the areas (geo zones) it covers, added with country and region dropdowns. Also the shipping profiles of a store, under `/admin/stores/[storeId]/shipping-profiles`: list, search, create and delete them, and on a profile's page, rename it and list, create, edit and delete its shipping options with their service zone and prices. |
| `http` | `postToHttpApi`, the forwarded client address, and the mapping from a problem `code` to a message. |
| `priceRegions` | Price region administration under `/admin/stores/[storeId]/price-regions`: list, create, edit and delete the price regions of a store, each with a name, a currency and the countries it covers. |
| `prices` | What every priced resource shares: the price fields of a form, the list of prices, the text of a price for a shopper, and the conversion between a typed amount and the `value` and `decimals` of the API. |
| `productDetails` | The [page of a product](#product-page) at `/stores/[storeId]/products/[productId]`: its images, options, variants and price. |
| `productSearch` | The shoppers' product search: the search box of the header and the `/search` page. |
| `products` | Product administration under `/admin/stores/[storeId]/products`: list, search, filter by status, create and delete the products of a store; on a product's page, edit its details, organization, images, attributes and options, and list, create, edit and delete its variants with their prices. Also the options, categories, tags and types the products of a store share, each on its own page. A category has a tax class, and the page of a product shows the one it gets from its categories. |
| `redis` | The Redis client and the call timeout. |
| `sessions` | The session store, the session cookie, the current session, and `runWithSessionToken` and `callWithSessionToken` for calls made with its token. |
| `stores` | Store administration under `/admin/stores`: list and delete stores, create them and add or remove managers found by email as an admin, and the store layout that every store section shares. |
| `taxes` | Tax administration under `/admin/stores/[storeId]/taxes`: list, search, create, change and delete the taxes, tax zones, tax classes and tax requirements of a store; on a tax's page, its tax rules, its relations with other taxes and its settings. |
| `users` | Sign-up, sign-in, sign-out, email verification, password reset, account page. |

### Dependency direction

- `app/` imports features. Features never import `app/`.
- `components/` may import `actions/`, `api/`, `calculations/` and `models/`. A component never imports `server/`, except a server component that only reads a cookie, like `SiteHeader`.
- `actions/` and pages import `server/`.
- Every module in `server/` starts with `import 'server-only'`, so the build fails if a client component reaches it. Secrets, Redis and internal URLs stay on the server.
- `api/` modules take the API base URL as an argument and use `fetch`, so the same module runs on both sides.

The backend's ports and container modules are not used here. Next.js has no composition root for Server Actions or components, and `vitest.mock` gives tests the seam that constructor injection gives the backend. A module depends on another module by importing it.

## Components

- Pages and layouts are server components. They read the environment and the session, and pass plain props down.
- A component is a client component (`'use client'`) only when it needs state, effects or event handlers. The forms are client components; the catalog is not.
- Every form uses `useActionState`. Its action is a Server Action when it touches the session (`signIn`, `signOut`) and a local async function that calls `api/` otherwise. The action returns the next form state, including the field values to keep, because React resets an uncontrolled form after its action. A form with several fields or dropdowns uses `ActionForm` from `common/components` instead: it runs the action in a transition on submit, so the fields keep what was typed after a failure, and a `key` from the state clears them after a success. It is disabled until React has hydrated the page, because the browser would send such a form itself, as a `GET` that loses the fields.
- A Server Action does not redirect from a page that changes its own address, such as the product page. Next.js drops the redirect of an action when the address changes while it runs. The action answers the path instead, and the component opens it with `router.push`.
- `app/(shop)/error.tsx` shows what a page or an action throws, such as a lost connection. Its button reads the page again, so it shows a change that was saved without an answer. The account page and the administration have their own.
- Form states are interfaces in `users/models` with a `failureCode`. Components turn a code into text with `describeUserFormFailure`. Problem codes come from the contract; `unreachable` and `password-mismatch` are the only codes the storefront adds.
- Tokens from mail links are checked against the contract pattern before any call. A malformed link shows the form that requests a new one.

### Country and region fields

The country and region dropdowns are `GeoOptionSelect`, a combobox that lists every option, filters them as the user types, ignoring case and accents, and submits each chosen code as a hidden input. Its options come from the [`iso-3166`](https://www.npmjs.com/package/iso-3166) package, the same one the backend validates codes with: `common/data/countryOptions.ts` lists the assigned countries, and `regionOptionsByCountry.ts` the ISO 3166-2 subdivisions of each, of every level, with the code the API expects (`M` for `ES-M`). `smallestRegionOptionsByCountry.ts` has only those that contain no other, for the address of a shopper. It asks `containsIso3166Subdivisions` of `@pimiento/backend-iso-3166`, because the `iso-3166` package places some subdivisions, such as the councils of Scotland, directly in their country.

## Product search

Every shop page has the search box of `SiteHeader`, and `/search` shows the results. Neither needs a session. The box is `SearchCombobox`, which suggests products while the shopper types, with the same `useLiveSearch` as the [administration](#live-search), and opens `/search` on submit. Its suggestions come from the browser, with the public API URL that the layout passes down.

`/search` is a server component, and its URL holds the whole search, so a shopper can share it, reload it, and go back:

| Parameter | Meaning |
| --- | --- |
| `q` | The text |
| `sort` | `price-asc` or `price-desc`; relevance without it |
| `currency` | The currency of the sort and the price range; `eur` without it |
| `min`, `max` | The price range, typed as decimals |
| `store` | One store; every store without it |
| `page` | The page |

`readSearchCriteria` reads them and ignores what is not valid, `buildSearchQuery` writes only what differs from the default, and `buildProductSearch` turns them into the body of the API. The API lists the currencies to administrators only, so the currency field offers the ones the products on the page have. The next page link follows `hasNextPage` of the answer, never the number of products.

Each result links to the [page of the product](#product-page).

## Product page

`/stores/[storeId]/products/[productId]` shows a published product to anyone. The server reads the product, every page of its variants, and the countries of its store in parallel, with [public operations](../backend/http.md#published-products) that need no session. A draft, an unknown product and an address that is not valid show the not-found page. The path has identifiers, because a store has no handle and the one of a product can change.

- **Choosing a variant**: each option is a group of radio buttons, and the page shows the variant that has every chosen value. A value that no variant has with the other chosen ones is crossed out, but it can still be chosen, so a shopper can move from one combination to another. A product with one variant shows it without a choice. When the options cannot tell the variants apart, the shopper chooses among the titles of the variants. The radio buttons are disabled until React has hydrated the page, or an early click would show one variant and keep another.
- **The address** names the chosen variant as `?variant=`, so a link opens the same one. `ProductDetailsView` writes it with `window.history.replaceState`, which asks the server for nothing. An unknown variant counts as none. When the address changes while the page is open, such as by the redirect of a Server Action, the page chooses the variant of the new one.
- **The price** is the one of the chosen variant in the currency of the country of the shopper, or `From` the lowest before a choice. Without a country the page shows none, and a variant without a price in the currency is not sold there. `ProductDetailsView` keeps the identifier of the chosen variant, never the variant itself, so a page that is rendered again shows its current price.

## Country of the shopper

Prices need a country before there is a cart or an account. The cookie `pimiento_country` holds the code of the one the shopper chose, for a year. It is `HttpOnly`, `SameSite=Lax`, and `Secure` in production. No rule depends on it, because a cart checks its country itself, so it lives in the browser, unlike a [session](./sessions.md). `readCountryCookie` ignores a value that is not a country code.

`resolveShopperCountry` picks the country of a page: the one of the cookie when the store serves it, or else the only country of the store, or else none, and then the page asks. When the store does not serve the country of the cookie, the page says so and offers the ones it serves. The Server Action `chooseCountry` sets the cookie, and Next.js renders the page again with it.

## Cart

A cart belongs to a shopper and a store, so a shopper has one open cart in each store they buy in. The storefront calculates no amount: after each change the page is rendered again from the API.

### Adding an item

`AddToCartForm` shows the quantity and the button while the product can be sent and has a price in the country of the page. It sends the variant, the quantity and that country to the Server Action `addToCart`. `addItemToCart` then finds the open cart of the store, or creates one for the country, and adds the item:

- **The cart is for another country.** Nothing is added. The page says so and asks. When the shopper agrees, the country is changed first. `CartCountryAgreement` says what they agreed to, so a cart that got a shipping address after the question asks again.
- **Another variant is chosen before the answer.** The result names the variant it is about, so the form keeps the variant and the country it sent in its state. It asks the question only while the page still shows both, and otherwise says that the item was not added. `ProductDetailsView` renders the form also for a variant without a price, with `isOnSale` as `false`, so that a result is not lost.
- **The country changes in another tab.** The addition names the country of the page, and the API refuses it with `cart-country-changed`. The page asks, like above.
- **Another tab creates the cart first.** `cart-already-open` reads the cart again, once.
- **No answer.** Adding twice adds twice, so the page does not say that it failed: it asks the shopper to look at the cart first. That is also so when the browser loses its connection to the storefront.

### Choose first, sign in later

When nobody is signed in, `addToCart` adds the item to the ones in the cookie `pimiento_pending_cart_items` and answers `signed-out`, and the form opens the sign-in page. `signIn` adds them one after another with `settlePendingCartItems`, and shows the cart. The first item that needs the shopper stops it and keeps the others waiting. When the cart is for another country, the item stays in the cookie, and its product page asks with `PendingCartItemNotice`. `acceptPendingCartItem` answers the page to show after that. `PendingCartItemAcceptanceForm` is disabled until React has hydrated the page, because React would run every earlier press, and the answer of the last one would hide the others. The cart page offers what still waits with `WaitingCartItemsNotice`. An item whose variant the shopper adds with `AddToCartForm` instead stops waiting.

- The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and lives one hour. It holds at most 10 items, each with a random identifier, the store, the product, the variant, the quantity and the country. Only a Server Action writes it, and `readPendingCartItemsCookie` parses every field with a schema, so nothing in it is trusted.
- **Each item is added once.** `claimPendingCartItem` sets its identifier in Redis with `SET … NX` before the first change. A sign-in sent twice claims it once, and the other one goes on with the next item. When Redis is down nothing is added.
- **A claimed item is not tried again.** A refusal shows the product page with its reason as `?addition=` and the variant it is about as `?variant=`, or the cart page when the product has no page any more. Only a country that changed after the claim and a session that ended keep the item, with a new identifier.
- **A claim without an answer is released.** Its value is random, and a script deletes the key only while it has that value, so the next try can claim the item, unless another request did.
- **An item that no longer waits is not taken for added.** Another request may have claimed it, or the cookie may have expired, so the cart page asks the shopper to check, with `?addition=item-no-longer-waiting`. An address can carry several codes, each in its own `addition`. The cart page returns to its whole address after a sign-in, and `settlePendingCartItems` takes this code along when it shows another page.
- An item that waits never makes the sign-in fail, and signing out deletes all of them.

### Cart page

`/cart` shows a section for each open cart, newest first, 10 on a page. A cart whose store is gone has no name for it, and its section is left out. The issues of a cart and of its items are shown in words, except those that only an address, a shipping method, or the store fixes. When the carts cannot be read, the page asks to try again and shows no old price.

The quantity of an item, its deletion, and the country of a cart are Server Actions that render the page again, also after a failure. The shipping address of a cart is always in its country, so changing the country of a cart that has one sends `{"countryCode": "FR", "shippingAddress": null}` in one request, after the shopper confirms that the address is removed.

The header links to the cart without a count, because a count would need the prices of every cart on every page, and a header that fails while Redis is down.

Each cart with items links to its checkout.

## Checkout page

`/cart/[cartId]/checkout` takes one open cart to the point where it could be ordered. The cart is the only state: nothing is kept in the browser or in the session, so a reload, a second tab and another device show the same section. `getCheckout` reads the cart and `findOpenSection` decides which section is open:

| Section | Open |
| --- | --- |
| The items | While one cannot be bought, or the store no longer serves the country. The page only says so and links to the cart, because no address fixes it. |
| Address | While the cart has no shipping address or has the issue `address-incomplete`, or with `?step=address` |
| Delivery | While an item has `shipping-method-missing` or a shipping method has an issue, or with `?step=delivery` |
| Review | Once the others are done |

A `?step=` that the cart is not ready for is ignored. A cart that is completed, belongs to someone else, or whose store is gone shows the not-found page, and an empty one goes back to the cart page. Every form is a Server Action that redirects to the page without `?step=`, and renders it again after a failure.

- **The address.** The country is the one of the cart, and only the cart page changes it, because it can change every price. The form links there only when the store serves another country, or when its countries cannot be read, which the cart page says. The region field offers only the regions that contain no other, since an address that names a whole community is not in a service zone of one of its provinces. An address without a postal code reaches fewer shipping options and the API cannot tell why it is missing, so the form asks for it until the shopper says that there is none. `findAddressGap` holds these rules. Both addresses go in one request, and `billingAddress` is `null` when the shopper says that they are the same.
- **The suggestion.** The form of a cart without an address starts with the newest shipping address in the same country among the last 10 carts of the user. It is not stored until the shopper sends it. When the carts cannot be read, the form starts empty.
- **The fields keep the addresses they started with.** The page is read again after a failure, and it can then know another address, such as one the shopper saved in another tab. `AddressForm` ignores it, because React would put it into the fields that the shopper left alone, next to what they typed in the others.
- **The delivery.** `buildDeliveryGroups` groups the items by shipping profile, and each group has its own choice. A group with a single option has it chosen, but it is stored like any other, when the shopper sends the form. When a group has no option there is nothing to send: the page links to the address and to the cart.
- **Storing the delivery.** `storeDelivery` deletes the shipping methods that no item needs any more, then adds the chosen ones, one after another. It stops at the first failure, and what it stored before stays and is marked as saved.
- **The taxes** depend on the address and the delivery, so the page shows the subtotals until both are stored, and says that the taxes come later. When they depend on a postal code that the address lacks, the address is open again and says so above its button, where the shopper is.
- **The review** shows what the API answers and calculates nothing. `describeCartTax` names each tax: one that the prices do not include stands before the total, after "Plus", or "Less" when it is withheld, and one that they include stands after it, after "Includes". `listCheckoutIssues` puts every issue that is left into words, with the place where it can be fixed.

## Administration

Admins and store managers open the administration, and each sees only what the HTTP API lets them do:

| Area | Admin | Store manager |
| --- | --- | --- |
| `/admin/stores` | Every store, and the form that creates one | The stores they manage |
| `/admin/stores/[storeId]` | Managers and deletion | Deletion |
| The other sections of a store | All | All, in the stores they manage |
| `/admin/currencies` | All | 404 |

`/admin` introduces the admin areas of the user's `AdministrationRole`, and the account page links to it when the user has one. The account page does not wait for that answer: it passes the promise of `canOpenAdministration` to `AdministrationLink` inside `Suspense`, so a slow store service delays only the link. `findAdministrationRole` answers `admin` for a user with the `admin` role, `store-manager` for a user the API lists a store to, and `undefined` for anyone else. Add a new admin area as an entry in `admin/data/adminSectionsByRole.ts`, under each role that can open it, and a route under `app/(shop)/admin/`.

The HTTP API decides who is an admin and who manages a store; the storefront never grants access on its own, and only hides what the API would refuse. The overview page calls `requireAdministrationRole`, which answers 404 to a user without a role. The currencies page calls `requireAdminUser`, which reads the current user and answers 404 to anyone without the `admin` role, because the API also lists currencies to store managers. The store list and the store page read the current user with `requireCurrentUser` and leave out the admin-only parts for a store manager. Every other admin page and Server Action calls the API with the session token through `runWithSessionToken`, and a page answers 404 when the API answers `forbidden`. An admin area runs on the storefront server, because its calls need the session token.

### Store sections

A store has many resources, so every page of one store sits under `/admin/stores/[storeId]` and shares its layout. The layout reads the store once with `findAdministeredStore`, which asks the store list for its identifier, so a store the user does not administer answers 404 the same way the pages do. It renders `StoreWorkspace`: the link back to the stores, the store header, and `StoreSectionNav`, one tab per entry of `stores/data/storeSections.ts`. The tab of the current path has `aria-current="page"`. Each section is a route of its own: `Overview` (deletion, and the managers for an admin) is the store page, `Products` is `/admin/stores/[storeId]/products`, `Fulfillment sets` is `/admin/stores/[storeId]/fulfillment-sets`, `Stock locations` is `/admin/stores/[storeId]/stock-locations`, `Shipping profiles` is `/admin/stores/[storeId]/shipping-profiles`, `Price regions` is `/admin/stores/[storeId]/price-regions`, and `Taxes` is `/admin/stores/[storeId]/taxes/classes`. Add a resource of a store as a feature folder, a route under `app/(shop)/admin/stores/[storeId]/`, and an entry in `storeSections`. A resource that belongs to another one nests its route under its parent's, as `fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]` does, and shows `Breadcrumbs` from `common/components` back up the chain; the section tab stays marked with `aria-current="true"` on those nested paths. A nested page reads its parents through their lists with an `ids` filter (`findFulfillmentSet`, `findServiceZone`), reads everything in one `runWithSessionToken` call joined by `combineHttpApiResults`, and answers 404 through `readFulfillmentAdministrationResult` when a parent is gone.

The fulfillment set pages read every stock location of the store with `listStockLocations`, for the stock location field, and a store without any gets a link to create one instead of the form. The shipping profile page also reads every service zone of the store, for the service zone field of its shipping options, with `readEveryHttpApiPage`, and the currencies. The API lists currencies to an admin and to a manager of any store, so both set prices there and choose the currency of a price region, while only an admin opens `/admin/currencies` to change the currencies themselves. An amount is typed as a decimal such as `10.50`, and `parsePriceAmount` splits its digits into the `value` and `decimals` the API takes, never through a floating-point number.

The `Products` section has pages of its own, so its layout adds `ProductSectionNav`, one link per entry of `products/data/productSections.ts`: `products`, `products/options`, `products/categories`, `products/tags` and `products/types`. Those static routes win over `products/[productId]`, whose identifier is a UUID. Tags and types have the same shape, so they share their components, Server Actions and API client, which take a `ProductTermKind`. The categories page lists a page of the categories with the path of each one, and its `search` parameter finds them by name. Each category links to its subcategories, with its identifier in the `parent` parameter, because one with subcategories cannot be deleted. A search covers the whole store, so it replaces `parent`. `ProductCategoryParentField` chooses the parent of a category in a `Modal` that searches the categories of the store, and offers neither the category itself nor those below it.

`getProductAdministration` reads what the product page needs: the product first, then its options, a page of its variants, a page of its categories and one of its tags, and every shared option, type and shipping profile of the store. A product offers some values of the options it uses. An option is either shared by the products of the store or exclusive to one product, and the API deletes an exclusive option once its product stops using it. An option added to a product leaves its variants without a value for it, so the variant list marks each of them until someone edits the variant. Each form of the page is a `ProductForm`, which wraps `ItemForm` from `common/components`, the holder of the form state, and sends only its own fields, so saving one never overwrites another.

A store may have thousands of categories and tags, so the product page never reads them all. `ProductRelationList` lists what the product has, a page at a time, and each row has a button that removes it. `ProductRelationPicker` opens a `Modal` with a `ProductRelationSearchList`, which lists the categories or tags of the store, a page at a time, and narrows them by name with `usePagedLiveSearch`. A `Modal` renders in the body of the document, so its fields never belong to a form around it. Both take a `ProductRelationKind`, and each button sends only the identifier to add or to remove, so it saves at once and never overwrites another change. A category shows its path from the root, because the product is in the categories above it too. The page of each list is a parameter of its own (`categoryPage`, `tagPage`, and `page` for the variants), and `buildProductPageQuery` keeps the others when one changes.

The tax class of a product is read-only on its page: `findTaxClassOfProduct` reads the tax class that `effectiveTaxClass` points at, and `ProductTaxClass` shows it with the path of the category it comes from, which `findTaxClassCategoryOfProduct` reads, so the user knows which category to change. The category page reads a page of the categories and every tax class of the store with `getProductCategoryAdministration`.

Taxes, tax zones and tax requirements share their list, search, deletion and API client, which take a `TaxItemKind`. `getTaxAdministration` reads what the page of a tax needs: the tax, all its tax rules, and the currencies, tax classes, taxes, tax requirements and tax zones its forms choose from. `describeTaxRule` puts a tax rule into words with their names. Each choice whose effect is not obvious is an `ExplainedSelectField`, which shows the hint of the chosen option. The options live in `taxes/data`, one ordered list per enum, with their labels and hints.

A tax form has lists that grow, such as steps, relations, conditions and brackets, some inside others. `TaxListField` gives each item a key and submits the keys in order as `<list>.keys`, and the fields of an item as `<list>.<key>.<field>`. `readTaxListItems` reads them back on the server, so a Server Action never parses JSON from the browser. A form must save an entity unchanged when nobody edits it: `TaxRuleForm.spec.tsx` checks it for every kind of condition and treatment, so a new kind needs a fixture there. Percentages are typed as percentages and converted by moving the decimal point in the text (`parsePercentage`, `formatPercentage`), never with floating-point arithmetic.

A section that lists a resource reads one page from the API, shows `PageNavigation` from `common/components` (`?page=` links, with a next page only when the page is full), and offers a live search, a creation form and a two-step deletion beside the list. Its Server Actions call `revalidatePath` for the section's route, so the list shows the change. A filter of a list lives in the URL, as the `status` of the products, the `valueLike` of tags and types and the `nameLike` of tax classes do, and `PageNavigation` keeps it through its `query`.

### Live search

A search that answers while the user types uses `LiveSearchField` from `common/components`, as the store manager, store name, fulfillment set name, stock location name, shipping profile name, product title and tax name searches do. It searches only once the trimmed text has at least 3 characters, the minimum the HTTP API accepts for `emailLike`, `nameLike` and `titleLike`. It also waits 250 ms after the last keystroke, and shows the first 5 matches. `useLiveSearch` drops the answer of any search that a later keystroke replaced, so an older answer never overwrites a newer one. Its `search` prop is a Server Action that takes the text and returns an `HttpApiResult` of the items. `usePagedLiveSearch` is the same search for a list the user can also browse: it shows the first page before anything is typed, searches from the first character, and `setPage` moves through the matches. With fewer than 3 characters its `search` action asks the HTTP API for the exact `name` or `value` instead of `nameLike` or `valueLike`, as `buildProductCategoryNameFilter` does, so a category called `TV` is found. Pass the imported action itself, not an inline function: the hook searches again whenever `search` changes. A search scoped to a store binds the store id once with `useMemo(() => action.bind(null, storeId), [storeId])`, as `FulfillmentSetNameSearch`, `StockLocationNameSearch`, `ShippingProfileNameSearch`, `ProductTitleSearch` and `TaxItemNameSearch` do.

## Configuration

Configuration comes from the environment at request time, not at build time, so one build runs in every environment. `readWebEnvironment()` calls `connection()` to opt the page into dynamic rendering and then validates the variables. Do not use `NEXT_PUBLIC_*` variables: they are inlined into the bundle at build time.

| Variable | Use |
| --- | --- |
| `PIMIENTO_WEB_HTTP_API_URL` | The HTTP service, as the storefront server reaches it. |
| `PIMIENTO_WEB_PUBLIC_HTTP_API_URL` | The HTTP service, as the browser reaches it. Pages pass it to client components. |
| `PIMIENTO_WEB_REDIS_URL` | The Redis that stores sessions and the claims of waiting cart items. |
| `PIMIENTO_WEB_HTTP_API_FORWARDING_SECRET` | One of the HTTP service's `PIMIENTO_HTTP_FORWARDING_SECRETS`. Set it together with `PIMIENTO_WEB_TRUST_PROXY_HOPS`, or leave both empty. |
| `PIMIENTO_WEB_TRUST_PROXY_HOPS` | The number of proxies in front of the storefront that append to `x-forwarded-for`, from 1 through 10. |
| `PORT` | The port `next start` and `next dev` listen on. `.env.example` sets 5173, the origin the auth mail links and CORS settings expect. |

## Styling

Tailwind CSS v4, configured in CSS. `src/app/globals.css` holds the theme: the `pepper` red scale and the `cream` and `ink` colours from the logo, and the rounded `font-display` stack. Purple, lime and amber come from Tailwind's own palette. Write classes in `className`; oxfmt sorts them. Share a class string through a calculation such as `buildButtonClassName`, not through `@apply`.

## Accessibility

Every field has a label. Errors render with `role="alert"` and confirmations with `role="status"`, so screen readers announce them. Decorative icons and images have `aria-hidden` or an empty `alt`. The `jsx-a11y` lint rules enforce the rest.
