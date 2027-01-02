Feature: Cart items

  A user puts product variants of published products in their cart, never
  products. A cart answers the current prices, and says what keeps each item
  from being bought when its product changes or is deleted.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the shipping profile "Parcels" of the store "Corner shop"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Euro"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"

  Scenario: A user adds a product variant
    When "Bob" adds 2 of "Plain shirt" to the cart of "Bob"
    Then the cart item addition of "Bob" succeeds with 204
    And the cart of "Bob" has 2 of "Plain shirt" at 1050 cents of "Euro"

  Scenario: A user adds a product variant at the prices of the country of the cart
    When "Bob" adds 2 of "Plain shirt" at the prices of "ES" to the cart of "Bob"
    Then the cart item addition of "Bob" succeeds with 204
    And the cart of "Bob" has 2 of "Plain shirt" at 1050 cents of "Euro"

  Scenario: A product variant at the prices of another country is not added
    When "Bob" adds 2 of "Plain shirt" at the prices of "PT" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 409 "cart-country-changed"
    And the cart of "Bob" has no items

  Scenario: A product variant is in a cart once
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Bob" adds 3 of "Plain shirt" to the cart of "Bob"
    Then the cart of "Bob" has 5 of "Plain shirt" at 1050 cents of "Euro"

  Scenario: An item has at most 999 units
    Given "Bob" added 999 of "Plain shirt" to the cart of "Bob"
    When "Bob" adds 1 of "Plain shirt" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 409 "cart-limit-reached"
    And the cart of "Bob" has 999 of "Plain shirt" at 1050 cents of "Euro"

  Scenario: A user changes the units of an item
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Bob" changes the units of "Plain shirt" in the cart of "Bob" to 4
    Then the cart item update of "Bob" succeeds with 204
    And the cart of "Bob" has 4 of "Plain shirt" at 1050 cents of "Euro"

  Scenario: A user takes an item out
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Bob" takes "Plain shirt" out of the cart of "Bob"
    Then the cart item deletion of "Bob" succeeds with 204
    And the cart of "Bob" has no items

  Scenario: A cart follows the price of a product variant
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Ada" prices the variant "Plain shirt" at 1250 cents of "Euro"
    Then the cart of "Bob" has 2 of "Plain shirt" at 1250 cents of "Euro"

  Scenario: An unknown product variant is not added
    When "Bob" adds an unknown product variant to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 404 "product-variant-not-found"

  Scenario: A product variant of another store is not added
    Given "Ada" created the store "Book shop"
    And "Ada" sells the product "Novel" of the store "Book shop" for 1050 cents of "Euro"
    When "Bob" adds 1 of "Novel" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 404 "product-variant-not-found"

  Scenario: A product that nothing can send is not added
    Given "Ada" sells the product "Gift card" of the store "Corner shop" for 1050 cents of "Euro"
    When "Bob" adds 1 of "Gift card" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 409 "product-variant-not-shippable"

  Scenario: A product without a price in the currency of the cart is not added
    Given "Ada" created the currency "Pound"
    And "Ada" sells the product "Tea" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Pound"
    When "Bob" adds 1 of "Tea" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 409 "product-variant-not-priced"

  Scenario: A deleted product variant stays in the cart with an issue
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Ada" deletes the variant "Plain shirt"
    Then "Plain shirt" in the cart of "Bob" soon has only the issue "product-variant-not-found"
    And the cart of "Bob" has no known total

  Scenario: A product back to draft is not sold
    Given "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Ada" takes the product "Plain shirt" back to draft
    Then "Plain shirt" in the cart of "Bob" soon has only the issue "product-not-published"
    When "Bob" adds 1 of "Plain shirt" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 404 "product-variant-not-found"

  Scenario: Another user does not change the cart
    Given "Mia" has a verified account with password "correct horse battery staple"
    And "Mia" signed in with password "correct horse battery staple"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    When "Mia" adds 1 of "Plain shirt" to the cart of "Bob"
    And "Mia" takes "Plain shirt" out of the cart of "Bob"
    Then the cart item addition of "Mia" is refused with 404 "cart-not-found"
    And the cart item deletion of "Mia" is refused with 404 "cart-not-found"
    And the cart of "Bob" has 2 of "Plain shirt" at 1050 cents of "Euro"
