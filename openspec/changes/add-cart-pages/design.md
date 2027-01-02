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
  session -- no --> keep[Add the item to a cookie] --> login[/login/]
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
- **A failure after a timeout is in doubt.** The message asks the shopper to look at the cart before they try again. The same goes for a connection that is lost between the browser and the storefront, because the item may be stored by then. The other forms end on the error page of the shop, which reads the page again when the shopper tries again, so it shows what was saved.
- **The browser opens the next page, not a redirect of the action.** The shopper can choose another variant while an addition runs. That changes the address, and Next.js then drops a redirect of the action, and with it the sign-in page or the reason of a refusal. So `addToCart` answers that nobody is signed in, `acceptPendingCartItem` answers the page to show, and the browser opens it. It does so even when the shopper has pressed a link meanwhile, because an item must not disappear without a message. Alternative considered: blocking the choice of a variant while an addition runs. The form and the question about a waiting item are separate parts of the page, and each would have to block the other.
- **A result names its variant**, because the page may show another one by the time the answer arrives. The page then says what became of the first one: that it is in the cart, or that it is not and why. That also holds when the new variant is not sold in the country of the page. The question about the country is only asked while the page shows the variant and the country it is about, because the form sends what the page shows. Otherwise the page says that the item was not added, and why. Alternative considered: hiding a result that is about another variant. The shopper would take a refused item for added.
- **The form waits for the JavaScript of the page.** Until then the browser would send the fields itself, as the query of the same address. Nothing would be added, and the chosen variant would be lost. So the form is disabled until it works, and so is the choice of a variant: a size clicked too early would look chosen while the page still has the one before it, and would add that one. Alternative considered: letting React run an early click later. The shopper may have chosen another variant by then, and the form would send the one before it. The button that agrees to change the country for a waiting item waits too. React would run every early click, and the second one would find the item gone and replace the reason of the first.
- **The browser forgets the cart page it kept**, like after every other change of a cart. Otherwise going back to it would show the cart without the item.

### The item survives the sign-in

When nobody is signed in, the action adds the item to the ones that wait in a cookie, `pimiento_pending_cart_items`, and the browser opens `/login`. Once `signIn` has created the session, it takes the items one after another. For each it looks for the open cart of its store, and then:

| The cart | `signIn` |
| --- | --- |
| None, or for the same country | Claims the item, adds it, and goes on with the next one |
| For another country | Adds nothing, keeps the item, and redirects to its product page, which asks |

After the last one it redirects to the cart page. The first item that needs the shopper, because of a question or a refusal, stops it, so they see one thing at a time. The items behind it keep waiting.

The product page reads the item from the cookie, so the question has the variant and the quantity that the shopper chose. When they agree, the action claims the item, [changes the country](#changing-the-country), adds it, and goes on with the others. The agreement is for that item only. When they do not, the item leaves the cookie. The cart page says how many items still wait, and offers to add them or to forget them, so none depends on the shopper finding its product page again.

When the shopper adds a variant with the form of its product page instead, its item stops waiting. Otherwise the pages would still offer it, and it would be added twice.

- **An item is added once.** The form of the sign-in can be sent twice at once, and both requests carry the cookie. So the item has a random identifier, and the one that adds it claims it first in Redis, with `SET … NX`. The other one adds nothing and goes on with the next item. The claim lives a day, longer than the cookie, whose hour starts again with each item that is chosen. Without Redis there is no claim, so nothing is added, and there is no session either.
- **An item that no longer waits is not taken for added.** Another request may have claimed it and been refused, or the cookie may have expired while the page asked. The storefront cannot tell, so the cart page asks the shopper to check whether the item is there. That message survives a sign-in, because the session may have ended too: the cart page returns to its whole address, and `signIn` takes the message along when it shows the page of another item instead.
- **A claimed item is not tried again.** It leaves the cookie, and when it cannot be added, a page says so. Otherwise a refused item would come back at the next sign-in in that browser, which can be of someone else. Only two failures are not final, because they add nothing: `cart-country-changed`, where the page asks, and `authentication-required`.
- **An item that still waits after those two failures gets a new identifier**, because its claim is used up. Nothing was added with the old one.
- **A claim without an answer is released.** Redis may store the claim after the storefront has given up, and the next try would find the item claimed. So the claim has a random value of its request, and the storefront sends a second command that deletes the key only while it has that value. Redis runs the commands of a client in order, so the second one always sees the first. The item keeps its identifier. With a new one, a sign-in that is sent twice could add it twice: once by the request that got its claim, and once more when the shopper tries again after the other one.
- **The reason is shown on a page that exists.** The product page of an item says why it was not added, also when the product itself cannot be read, because the same outage can cause both. When the store or the product is gone there is no such page, so the cart page says it. The storefront asks for the product to know, because the cart only answers that the variant does not exist. The message names the variant, and the product page chooses the variant of its address, also when the page was already open for another variant of the product. Otherwise the message would stand beside a variant that was added, and the shopper would add that one again. When the session has ended, it does not ask: the items stay in the cookie, and the next sign-in says it.
- **At most 10 items wait**, because a browser stores 4 KiB in a cookie. The next one is refused with a message that asks to sign in first. Choosing a variant again replaces its item.
- **Signing out deletes the cookie**, so no item waits for the next person.
- The sign-in itself never fails because of an item.
- The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and lives one hour. That is enough to create an account and confirm an email in the same browser.
- It holds for each item its identifier, a store, a product, a variant, a quantity, and a country. The product is only there to lead back to its page, which a variant alone does not. Nothing in it is trusted: the action parses every field with a schema, the identifiers as UUIDs, and the HTTP API checks the item like any other.
- Only a Server Action writes it, and Next.js refuses one from another origin, so a link cannot put something in the cart of a shopper.

Alternatives considered:

- **Adding the item from the address of the page after the sign-in**, as in `/cart/add?variant=`. A `GET` would then change the cart, and any site could link to it.
- **Only the last item waits.** A shopper who goes back from the sign-in page and chooses something else would lose the first item, and nothing would say so.
- **A cart in the browser until the shopper signs in.** Two carts with two sets of rules, and a merge that has to settle every conflict between them.

### Returning after the sign-in

`/login` and `/session-ended` take a `next` path. `signIn` redirects to it instead of `/account`. It is accepted only when it resolves, against the origin of the storefront, to that same origin, and starts with one `/`. Anything else is ignored. Without that check, a link to the storefront could send a shopper who has just typed a password to another site.

`runWithSessionToken` gains the path to return to, which the cart page sets to its own address, with its messages and its page number. Pages that do not set one behave as today, and end at `/account`. Those are the account page and the administration, whose guards, such as `requireCurrentUser`, redirect without a path. They can name theirs when someone needs it.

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

One function of the storefront server does it for the cart page and for the product page. Without it, a shopper with an address could never leave a country, not even one that the store no longer serves: a user has one open cart in each store, and nothing deletes it. The billing address stays, because it can be in any country.

Alternative considered: the API clears the address on its own. A client that changes the country by mistake would then lose an address without having named it.

### The cart names its store

A section needs the name of its store. The only read by identifier that a shopper may use is one call for each store. `Cart` therefore answers `store`, with the identifier and the name, as a product search result does, and `storeId` goes away. The HTTP service asks `StoreService.FindMany` once for the stores of a page.

A cart whose store is not in the answer is being deleted with it. It stays in the page, with `null` as the name of its store, and the cart page leaves its section out. So a page is shorter than its `pageSize` only when it is the last one, and a client knows from a full page that there can be another, like in every other list. Alternative considered: leaving the cart out of the answer. A page would then be short with more carts behind it, and the answer has nothing to say so.

`POST /v1/carts` asks for the store before it creates the cart. An unknown one is then `store-not-found` without a creation, and nothing can fail once the cart is stored.

### The header

The header gets a link to `/cart` without a count. A count needs the carts of the user with their live prices on every page of the storefront, and would stop the header from rendering while Redis is down.

## Risks / Trade-offs

- [The cart page needs six services to answer] → It asks the shopper to retry, like the account page. An old price would be worse.
- [A confirmation link opened in another browser loses the items that wait] → The shopper chooses them again. Keeping it on the server needs an identity that a signed-out shopper does not have.
- [A shopper expects one cart for everything] → Each section says which store it is for, and each store is paid and sent apart.

## Migration Plan

Deploy the cart service, then the HTTP service, then the storefront. `storeId` leaves the answers of the cart at once, because no deployed client reads it.
