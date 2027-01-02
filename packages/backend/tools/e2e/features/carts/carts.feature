Feature: Carts

  A signed-in user creates a cart in a store for a country, and has at most one
  open cart in each store. The country gives the cart its currency. A user
  reads and changes only their own carts, and no operation completes one.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the shipping profile "Parcels" of the store "Corner shop"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"

  Scenario: A user creates a cart
    When "Bob" creates a cart in the store "Corner shop" in the country "ES"
    Then the cart creation of "Bob" succeeds with 201
    And the created cart of "Bob" is empty and in "Euro"

  Scenario: A user has one open cart in a store
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" creates a cart in the store "Corner shop" in the country "PT"
    Then the cart creation of "Bob" is refused with 409 "cart-already-open"

  Scenario: A user has a cart in each store
    Given "Ada" created the store "Book shop"
    And "Ada" created the price region "Spain" of the store "Book shop" in "Euro" for the countries "ES" and "PT"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" creates a cart in the store "Book shop" in the country "ES"
    Then the cart creation of "Bob" succeeds with 201

  Scenario: A cart needs a country the store serves
    When "Bob" creates a cart in the store "Corner shop" in the country "FR"
    Then the cart creation of "Bob" is refused with 409 "country-not-served"

  Scenario: A cart needs an assigned country
    When "Bob" creates a cart in the store "Corner shop" in the country "XX"
    Then the cart creation of "Bob" is refused with 400 "invalid-request"

  Scenario: A cart needs a store
    When "Bob" creates a cart in an unknown store
    Then the cart creation of "Bob" is refused with 404 "store-not-found"

  Scenario: An anonymous shopper has no carts
    Given "Mia" has no account
    When "Mia" creates a cart in the store "Corner shop" in the country "ES"
    And "Mia" lists the carts
    Then the cart creation of "Mia" is refused with 401 "authentication-required"
    And the cart search of "Mia" is refused with 401 "authentication-required"

  Scenario: A user lists their open cart in a store
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" lists the open carts in the store "Corner shop"
    Then the cart search of "Bob" finds only their cart
    And the cart of "Bob" names the store "Corner shop"
    When "Bob" lists the completed carts
    Then the cart search of "Bob" finds nothing

  Scenario: A page has at most 10 carts
    When "Bob" lists the carts 11 at a time
    Then the cart search of "Bob" is refused with 400 "invalid-request"

  Scenario: An admin reads and changes no cart of another user
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Ada" reads the cart of "Bob" by its identifier
    Then the cart search of "Ada" finds nothing
    When "Ada" moves the cart of "Bob" to the country "PT"
    Then the cart update of "Ada" is refused with 404 "cart-not-found"
    When "Ada" lists the shipping options of the cart of "Bob"
    Then the cart shipping option search of "Ada" is refused with 404 "cart-not-found"

  Scenario: A cart moves to a country with another currency
    Given "Ada" created the currency "Pound"
    And "Ada" created the price region "Islands" of the store "Corner shop" in "Pound" for the countries "GB" and "IE"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" moves the cart of "Bob" to the country "GB"
    Then the cart update of "Bob" succeeds with 204
    And the cart of "Bob" is in "Pound"

  Scenario: A cart does not move to a country the store does not serve
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" moves the cart of "Bob" to the country "FR"
    Then the cart update of "Bob" is refused with 409 "country-not-served"

  Scenario: A store stops serving the country of a cart
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Euro"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Ada" sets the countries of the price region "Iberia" to "PT" and "FR"
    Then the cart of "Bob" has no currency
    When "Bob" adds 1 of "Plain shirt" to the cart of "Bob"
    Then the cart item addition of "Bob" is refused with 409 "country-not-served"
    When "Bob" moves the cart of "Bob" to the country "PT"
    Then the cart of "Bob" is in "Euro"

  Scenario: No user completes a cart
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Bob" sends a completion date for the cart of "Bob"
    Then the cart update of "Bob" is refused with 400 "invalid-request"
    When "Bob" lists the open carts in the store "Corner shop"
    Then the cart search of "Bob" finds only their cart

  Scenario: The carts of a store are deleted with it
    Given "Bob" created a cart in the store "Corner shop" in the country "ES"
    When "Ada" deletes the store "Corner shop"
    Then "Bob" soon has no carts
