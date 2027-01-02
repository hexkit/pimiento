# Spec Delta

## Purpose

Lets a shopper fill a cart in the storefront, see what it costs now, and change it.

## ADDED Requirements

### Requirement: Add to the cart
The product page SHALL let a shopper add the chosen variant to their open cart in its store, with a quantity from 1 to 999, and SHALL create that cart for the country of the page when there is none.

#### Scenario: First item
- **WHEN** a signed-in shopper without a cart in the store adds 2 units of a variant
- **THEN** they have an open cart in that store with 2 units of it
- **AND** the page says so, with a link to the cart

#### Scenario: Add it again
- **WHEN** the cart has 2 units of the variant and the shopper adds 1 more
- **THEN** the cart has 3 units

#### Scenario: Another variant chosen before the answer
- **WHEN** a signed-in shopper adds a variant, and chooses another one before the page answers
- **THEN** the page says whether the first variant is in the cart, by its name, and why when it is not
- **AND** it does so even when the other variant is not sold in the country of the page

#### Scenario: Back to the cart
- **WHEN** a shopper opens the product from the cart page, adds 1 more unit, and goes back with the browser
- **THEN** the cart page has the new quantity and the new sum

#### Scenario: Connection lost
- **WHEN** the connection of the shopper is lost after the item is added and before the page knows
- **THEN** the page says that it could not tell whether the item was added, and links to the cart

#### Scenario: Page still loading
- **WHEN** the shopper presses the button before the page can add anything
- **THEN** nothing happens, the button looks disabled, and the chosen variant stays chosen

#### Scenario: Variant chosen while the page loads
- **WHEN** the shopper clicks another variant before the page can follow the choice
- **THEN** the page still shows the one before it as chosen, and that is the one the button adds

#### Scenario: No variant chosen
- **WHEN** the shopper has not chosen a value of each option
- **THEN** the page asks for the choice and adds nothing

### Requirement: Cart for another country
The storefront SHALL NOT add an item to a cart for another country than the one whose prices the page showed, unless the shopper agrees to change the country of the cart. That SHALL hold at the moment the item is added.

#### Scenario: Shopper agrees
- **WHEN** the page shows prices for Spain, the cart in that store is for Portugal, and the shopper agrees to change it
- **THEN** the cart is for Spain and has the item

#### Scenario: Cart with an address
- **WHEN** the cart also has a shipping address in Portugal
- **THEN** the page says that the address will be removed before the shopper agrees
- **AND** the cart is then for Spain, has the item, and has no shipping address

#### Scenario: Shopper does not agree
- **WHEN** the shopper keeps the country of the cart
- **THEN** nothing is added, and the cart does not change

#### Scenario: Another variant chosen before the question
- **WHEN** the cart is for another country, and the shopper chooses another variant before the page asks
- **THEN** nothing is added, and the page says that the first variant was not added, for which country the cart is, and that it can be added again

#### Scenario: Country changed in another tab
- **WHEN** the cart is for Spain when the page looks at it, and another tab changes it to Portugal before the item is added
- **THEN** nothing is added, and the page asks the shopper

### Requirement: Choose first, sign in later
A shopper who is not signed in SHALL be asked to sign in when they add an item, and the item SHALL be added exactly once after they have signed in, within one hour and in the same browser. Up to 10 items SHALL wait for the sign-in. When the cart in the store of an item is for another country, the item SHALL wait, with its quantity, until the shopper agrees to change it or not. An item that is not added SHALL NOT disappear without a message.

#### Scenario: Sign in
- **WHEN** a shopper who is not signed in adds an item and then signs in
- **THEN** the cart page appears, and the cart has the item

#### Scenario: Two items
- **WHEN** a shopper who is not signed in adds an item, goes back, adds another one, and then signs in
- **THEN** their cart has both

#### Scenario: Another variant chosen meanwhile
- **WHEN** a shopper who is not signed in adds an item, and chooses another variant before the page answers
- **THEN** the sign-in page still appears, and the first variant is the one that waits

#### Scenario: Too many items
- **WHEN** 10 items wait and the shopper adds another variant without signing in
- **THEN** the page says that it was not added, and asks to sign in first

#### Scenario: Another item behind a question
- **WHEN** two items wait, and the page asks about the country of the cart for the first one
- **THEN** the second one is added after the shopper agrees
- **AND** the cart page offers to add it when they do not agree

#### Scenario: Cart for another country
- **WHEN** a shopper chooses 2 units at the prices of Spain and signs in, and their cart in that store is for Portugal
- **THEN** the product page asks whether to change the country of the cart, and nothing is added yet
- **AND** the cart has the 2 units once the shopper agrees

#### Scenario: Shopper keeps the country
- **WHEN** the shopper does not agree
- **THEN** nothing is added, and the next sign-in in that browser does not ask again

#### Scenario: Sign-in sent twice
- **WHEN** the sign-in form is sent twice at the same time with an item that waits
- **THEN** the cart has the quantity that the shopper chose, and not twice as many

#### Scenario: Signed out before an answer
- **WHEN** the shopper signs out while the page asks about the country, and another one signs in in that browser
- **THEN** the other one is not asked, and nothing is added to their cart

#### Scenario: Item no longer sold
- **WHEN** the store deletes the variant before the shopper has signed in
- **THEN** the shopper is signed in, and the product page says that the item was not added
- **AND** the next sign-in in that browser does not try it again

#### Scenario: Product no longer published
- **WHEN** the store deletes or unpublishes the product before the shopper has signed in
- **THEN** the shopper is signed in, and the cart page says that an item was not added

#### Scenario: Product cannot be read
- **WHEN** the product service is down while the item is added after the sign-in
- **THEN** the product page says that it could not tell whether the item was added, and links to the cart

#### Scenario: No answer about the claim
- **WHEN** the storefront does not learn in time whether it may add the item, and the shopper tries again
- **THEN** the item is added
- **AND** it is not added again when another request had already added it

#### Scenario: Item no longer waits
- **WHEN** the shopper agrees to change the country more than an hour after they chose the item
- **THEN** nothing is added, and the cart page asks them to check whether the item is there

#### Scenario: Item no longer waits and the session ended
- **WHEN** the shopper signs out in another tab, and then agrees to change the country on the page that still asks
- **THEN** they are asked to sign in, and the cart page then asks them to check whether the item is there

#### Scenario: Two variants of one product
- **WHEN** two variants of a product wait, the shopper agrees on the page of the first one, and the second one is refused
- **THEN** the product page names the second one as not added, and has it chosen instead of the first one

#### Scenario: Agreement while the page loads
- **WHEN** the shopper presses the button that changes the country and adds the item before the page can show that it was pressed
- **THEN** nothing happens, and the button looks disabled until it works

#### Scenario: Another variant chosen while an item is added
- **WHEN** the shopper agrees to change the country, chooses another variant before the page answers, and an item is refused
- **THEN** the product page still names the item that was not added

#### Scenario: Added from the product page
- **WHEN** an item waits, and the shopper adds its variant with the form of the product page
- **THEN** no page offers that item any more

#### Scenario: Link from another site
- **WHEN** a shopper opens any link from another site
- **THEN** nothing is added to their cart

### Requirement: Cart page
The storefront SHALL show a signed-in shopper their open cart in each store, with its country, its items with their current prices, and the sum of the items. An item that cannot be bought SHALL say why, in words.

#### Scenario: Two stores
- **WHEN** a shopper has open carts in two stores
- **THEN** the page has a section for each, with the name of the store

#### Scenario: Store deleted meanwhile
- **WHEN** a store was deleted and its cart is not deleted yet
- **THEN** the page has no section for it, and the ones after it can still be reached

#### Scenario: Deleted variant
- **WHEN** a store deletes a variant that is in the cart
- **THEN** its item says that it is no longer sold, and the cart shows no sum

#### Scenario: No cart
- **WHEN** a shopper without an open cart opens the page
- **THEN** it says that there is nothing in the cart and links to the search

#### Scenario: Service down
- **WHEN** the current prices cannot be read
- **THEN** the page asks the shopper to try again, and shows no old price

### Requirement: Change a cart in the storefront
A shopper SHALL change the quantity of an item, delete an item, and change the country of a cart to another one that the store serves.

#### Scenario: Change the quantity
- **WHEN** a shopper sets the quantity of an item to 4
- **THEN** the page shows 4 units with the new subtotal and sum

#### Scenario: Change the country
- **WHEN** a shopper changes the country of a cart to one in another currency
- **THEN** the page shows every price in that currency

#### Scenario: Change the country of a cart with an address
- **WHEN** a shopper changes the country of a cart that has a shipping address, and confirms it
- **THEN** the cart has the new country and no shipping address

#### Scenario: Leave a country that is no longer served
- **WHEN** a store stops serving the country of a cart that has a shipping address
- **THEN** the shopper can change the cart to a country that the store serves
