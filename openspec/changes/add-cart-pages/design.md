# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- A user has at most one open cart in a store, so a shopper who buys in three stores has three carts. `GET /v1/carts` answers up to 10, resolved with live prices and issues.
- `POST /v1/carts` needs a country the store serves. A second open cart is refused with `cart-already-open`.
- Adding an item adds to the quantity the cart has, so sending it twice adds twice. Setting a quantity does not.
- The cart application reads the country of a cart to check the price of a new item, and stores the item without looking at the country again.
- A signed-out shopper has no session. `runWithSessionToken` sends them to `/session-ended`, then to `/login`, and `signIn` always ends at `/account`.
- The header only checks whether the session cookie exists, so it renders while Redis is down.

## Goals / Non-Goals

**Goals:**

- Nobody loses what they chose because they had to sign in.
- A shopper never pays in a currency they did not see.

**Non-Goals:**

- A cart that works while the HTTP API is down.

## Decisions

### Adding an item

`addToCart` is a Server Action with the store, the product, the variant, the quantity, and the country the page showed:

```mermaid
flowchart TD
  start[addToCart] --> session{Signed in?}
  session -- no --> keep[Keep the item in a cookie] --> login[/login/]
  session -- yes --> find[GET /v1/carts?storeIds&isCompleted=false]
  find -- none --> create[POST /v1/carts with the country]
  create -- cart-already-open --> find
  find -- same country --> add[POST …/items with the country]
  add -- cart-country-changed --> ask
  find -- another country --> ask[Ask the shopper] -- agrees --> change[PATCH /v1/carts with the country] --> add
  create --> add
```

- **Two tabs can create the cart at once.** The one that gets `cart-already-open` reads again, once, and continues with the cart of the other.
- **The cart can be for another country** than the page showed, with other prices. The action then adds nothing. The page says for which country the cart is and offers to [change it](#changing-the-country), which is done before the item is added. Alternative considered: adding to the cart as it is. The shopper would see €10 on the page and £9 in the cart without a word.
- **The country can change between the read and the addition**, in another tab. So the addition names the country the page showed, and the cart application refuses it with `CART_COUNTRY_CHANGED` when the cart has another one. It checks that in the `UPDATE` that locks the cart, in the transaction that stores the item, so nothing can come in between. The storefront then asks the shopper, like for any cart of another country. The field is optional in both contracts, because a client that shows no prices has nothing to name.
- **A failure after a timeout is in doubt.** The message asks the shopper to look at the cart before they try again.

### The item survives the sign-in

When nobody is signed in, the action writes the item to a cookie, `pimiento_pending_cart_item`, and redirects to `/login`. Once `signIn` has created the session, it looks for the open cart of the store, and then:

| The cart | `signIn` |
| --- | --- |
| None, or for the same country | Claims the item, adds it, and redirects to the cart page |
| For another country | Adds nothing, keeps the cookie, and redirects to the product page, which asks |

The product page reads the item from the cookie, so the question has the variant and the quantity that the shopper chose. When they agree, the action claims the item, [changes the country](#changing-the-country), and adds it. When they do not, it deletes the cookie.

- **An item is added once.** The form of the sign-in can be sent twice at once, and both requests carry the cookie. So the item has a random identifier, and the one that adds it claims it first in Redis, with `SET … NX` and the life of the cookie. The other one adds nothing and redirects to the cart page. Without Redis there is no claim, so nothing is added, and there is no session either.
- **A claimed item is not tried again.** The cookie is deleted with the claim, and when the item cannot be added, the product page says so. Otherwise a refused item would come back at the next sign-in in that browser, which can be of someone else. Only `cart-country-changed` is not final: the item is kept with a new identifier, and the page asks.
- **Signing out deletes the cookie**, so an item that waits for an answer does not wait for the next person.
- The sign-in itself never fails because of the item.
- The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and lives one hour. That is enough to create an account and confirm an email in the same browser.
- It holds its identifier, a store, a product, a variant, a quantity, and a country. The product is only there to lead back to its page, which a variant alone does not. Nothing in it is trusted: the action parses every field with a schema, the identifiers as UUIDs, and the HTTP API checks the item like any other.
- Only a Server Action writes it, and Next.js refuses one from another origin, so a link cannot put something in the cart of a shopper.

Alternatives considered:

- **Adding the item from the address of the page after the sign-in**, as in `/cart/add?variant=`. A `GET` would then change the cart, and any site could link to it.
- **A cart in the browser until the shopper signs in.** Two carts with two sets of rules, and a merge that has to settle every conflict between them.

### Returning after the sign-in

`/login` and `/session-ended` take a `next` path. `signIn` redirects to it instead of `/account`. It is accepted only when it resolves, against the origin of the storefront, to that same origin, and starts with one `/`. Anything else is ignored. Without that check, a link to the storefront could send a shopper who has just typed a password to another site.

`runWithSessionToken` gains the path to return to, which the cart page sets. Pages that do not set one behave as today, and end at `/account`. Those are the account page and the administration, whose guards, such as `requireCurrentUser`, redirect without a path. They can name theirs when someone needs it.

### The cart page

`/cart` reads `GET /v1/carts?isCompleted=false` and shows one section for each cart, newest first, each with its store, its country, its items, and the sum of the items. It is one page for all stores because a cart belongs to the user and not to a page of a store.

- Each item shows its thumbnail, titles, unit price, quantity, and subtotal, and links to its product page while the product can be read.
- `issues` become sentences. `shipping-method-missing` and `shipping-address-missing` are not shown here, because nothing on this page can fix them.
- The quantity is a number field with its own form, and `PATCH …/items/{cartItemId}` sets it. Setting the same one twice is harmless. An item at 0 is not a quantity, so deleting has its own button.
- The country is a select with the countries the store serves, which [changes it](#changing-the-country).
- A cart without items stays, and its section says that it is empty. Nothing deletes carts.
- More than 10 open carts are paged with `PageNavigation`.

After each change the page is rendered again from the API. No amount is calculated in the storefront.

### Changing the country

The shipping address of a cart is always in its country, and the API refuses a new country while the address is in the old one. So the storefront sends both in one request, `{"countryCode": "FR", "shippingAddress": null}`, when the cart has a shipping address. The form says before that the address will be removed and that prices can change, and needs a confirmation. A cart without one only sends the country.

One Server Action does it for the cart page and for the product page. Without it, a shopper with an address could never leave a country, not even one that the store no longer serves: a user has one open cart in each store, and nothing deletes it. The billing address stays, because it can be in any country.

Alternative considered: the API clears the address on its own. A client that changes the country by mistake would then lose an address without having named it.

### The cart names its store

A section needs the name of its store. The only read by identifier that a shopper may use is one call for each store. `Cart` therefore answers `store`, with the identifier and the name, as a product search result does, and `storeId` goes away. The HTTP service asks `StoreService.FindMany` once for the stores of a page.

A cart whose store is not in the answer is being deleted with it. It stays in the page, with `null` as the name of its store, and the cart page leaves its section out. So a page is shorter than its `pageSize` only when it is the last one, and a client knows from a full page that there can be another, like in every other list. Alternative considered: leaving the cart out of the answer. A page would then be short with more carts behind it, and the answer has nothing to say so.

`POST /v1/carts` asks for the store before it creates the cart. An unknown one is then `store-not-found` without a creation, and nothing can fail once the cart is stored.

### The header

The header gets a link to `/cart` without a count. A count needs the carts of the user with their live prices on every page of the storefront, and would stop the header from rendering while Redis is down.

## Risks / Trade-offs

- [The cart page needs six services to answer] → It asks the shopper to retry, like the account page. An old price would be worse.
- [A confirmation link opened in another browser loses the pending item] → The shopper chooses it again. Keeping it on the server needs an identity that a signed-out shopper does not have.
- [A shopper expects one cart for everything] → Each section says which store it is for, and each store is paid and sent apart.

## Migration Plan

Deploy the cart service, then the HTTP service, then the storefront. `storeId` leaves the answers of the cart at once, because no deployed client reads it.
