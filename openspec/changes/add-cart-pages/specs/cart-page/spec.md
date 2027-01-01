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

#### Scenario: Country changed in another tab
- **WHEN** the cart is for Spain when the page looks at it, and another tab changes it to Portugal before the item is added
- **THEN** nothing is added, and the page asks the shopper

### Requirement: Choose first, sign in later
A shopper who is not signed in SHALL be asked to sign in when they add an item, and the item SHALL be added exactly once after they have signed in, within one hour and in the same browser. When their cart in that store is for another country, the item SHALL wait, with its quantity, until the shopper agrees to change it or not.

#### Scenario: Sign in
- **WHEN** a shopper who is not signed in adds an item and then signs in
- **THEN** the cart page appears, and the cart has the item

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
