# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- `PATCH /v1/carts/{cartId}` sets both addresses. The shipping address must be in the country of the cart, and needs a province when ISO 3166-2 divides the country.
- `GET /v1/carts/{cartId}/shipping-options` answers the options that reach the address, each with its price and its shipping profile. Without an address it answers none.
- A cart has one shipping method for each shipping profile of its items, and each item says which profile it has.
- A change of the address keeps the shipping methods, and the ones that no longer fit answer an issue.
- A service zone of a province does not cover an address that names only the region around it.

## Goals / Non-Goals

**Goals:**

- The cart is the only state. A reload, a second tab, and another device show the same step.
- An address that the form accepts leads to every shipping option that reaches it.

**Non-Goals:**

- Checking that an address exists.

## Decisions

### One page, and the cart says which step is next

`/cart/[cartId]/checkout` has three sections: address, delivery, and review. The server renders them from the cart, and the first one that is not done is open:

| Section | Done when |
| --- | --- |
| Address | The cart has a shipping address |
| Delivery | No item has `shipping-method-missing`, and no shipping method has an issue |
| Review | Never. It is where the page ends. |

A section that is done shows its summary and a link to change it, `?step=address` or `?step=delivery`. Nothing is kept in the browser or in the session, so there is nothing to lose. A `?step=` that the cart is not ready for is ignored.

A cart that is not found, or belongs to someone else, answers the 404 page. An empty one goes back to the cart page. A cart with an item that cannot be bought shows that first, with a link to the cart page, because no address fixes it.

### The address form

- The country is the one of the cart and is shown without a control, with a link to the cart page to change it, which removes the shipping address. A store that serves no other country has no link. Changing it here could change every price in the middle of an address.
- The region field offers only the subdivisions that contain no other. In Spain those are the provinces and not the autonomous communities. Someone who chose Madrid the community instead of Madrid the province would see no option of a zone for the province, and no reason. The administration keeps offering all of them, because a store may deliver to a whole community. The `iso-3166` package places the councils of Scotland directly in the United Kingdom, so the storefront takes the parents from `@pimiento/backend-iso-3166`, which corrects that, and not from the package it uses for the names.
- The postal code is asked for. An address really without one has a box for it, `This address has no postal code`. The API cannot ask, because it does not know which countries have them, and an address without one reaches fewer shipping options: those of a zone of postal codes are left out, and nothing would say so.
- The fields carry the `autocomplete` tokens of a shipping address, so a browser fills them.
- The billing address is the shipping one unless the shopper says otherwise. It then has a form of its own, with any country.
- Both are sent in one request, so a cart never keeps one of them from before.
- The lengths are the ones of the contract, and what the API refuses shows beside the form, which keeps what was typed.

### The form starts filled

The form of a cart without an address starts with the shipping address of the newest of the last 10 carts of the user that has one in the same country, completed ones included. They come from `GET /v1/carts`, which answers only the carts of the user. It is a suggestion: nothing is stored until the shopper sends the form. When the list cannot be read, the form starts empty.

Alternative considered: an address book. It needs an owner, its own operations, and a way to edit it, and the last address is the right one almost every time.

### Delivery by group

The items are grouped by shipping profile, and each group shows its items, its options with their prices, and the chosen one. Most carts have one group, which then needs no title. With several, the page says that they are sent apart.

- A group with one option has it selected, but it is stored only when the shopper continues, like any other choice.
- A group without options says that the store does not send those items to this address, and links to the address and to the cart. When the address has no postal code, it says that one can lead to more options.
- One form sends every group. The Server Action adds the shipping methods one after another. When one fails, the ones before it stay, and the page is rendered from the cart, so it shows what was stored and what was not.
- A shipping method that no item needs any more is deleted by the same action, because its issue would stop the order and no option on the page explains it.

### Review

The review shows the items, both addresses, the chosen options, and the subtotals the API answers. It calculates nothing. Every issue that is left has a sentence and a link to where it can be fixed.

## Risks / Trade-offs

- [The page ends without a button until orders exist] → Do not release the link from the cart page to production before `add-orders`. Everything else can be.
- [Some countries have a list of subdivisions that shoppers do not know, such as boroughs] → The field searches by name, and ISO 3166-2 is what the service zones use. A field for each country can come later.
- [The last address can be an old one] → It is shown in full, in a form, before it is used.
