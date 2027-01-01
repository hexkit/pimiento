Feature: Cart shipping

  A user gives their cart a shipping address in its country, and chooses a
  shipping option that sends its items there. A cart with items, an address, and
  a shipping method for each shipping profile has nothing left to fix.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the shipping profile "Parcels" of the store "Corner shop"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    And "Ada" added the service zone "Spain" to the fulfillment set "Home delivery"
    And "Ada" added the country "ES" as the geo zone "Spain" to the service zone "Spain"
    And "Ada" created the shipping option "Courier" of the shipping profile "Parcels" to the service zone "Spain" for 495 cents of "Euro"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Euro"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"

  Scenario: A user chooses a shipping option
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" lists the shipping options of the cart of "Bob"
    Then the cart shipping option search of "Bob" finds only "Courier" for 495 cents of "Euro"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart shipping method addition of "Bob" succeeds with 204
    And the cart of "Bob" has only the shipping method "Courier"
    And the cart of "Bob" costs 2595 cents of "Euro"
    And the cart of "Bob" is open and has no issues

  Scenario: A cart without a shipping address has no shipping options
    When "Bob" lists the shipping options of the cart of "Bob"
    Then the cart shipping option search of "Bob" finds nothing
    And the cart of "Bob" has the issue "shipping-address-missing"

  Scenario: A shipping address is in the country of the cart
    When "Bob" sets the shipping address of the cart of "Bob" in the country "PT" and the province "11"
    Then the cart update of "Bob" is refused with 409 "cart-country-mismatch"

  Scenario: A shipping address needs a province of its country
    When "Bob" sets the shipping address of the cart of "Bob" in the country "ES" and the province "ZZ"
    Then the cart update of "Bob" is refused with 400 "invalid-request"

  Scenario: A cart does not leave the country of its shipping address
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" moves the cart of "Bob" to the country "PT"
    Then the cart update of "Bob" is refused with 409 "cart-country-mismatch"

  Scenario: A shipping option that does not reach the address is not chosen
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    And "Ada" added the service zone "Portugal" to the fulfillment set "Home delivery"
    And "Ada" added the country "PT" as the geo zone "Portugal" to the service zone "Portugal"
    And "Ada" created the shipping option "Post" of the shipping profile "Parcels" to the service zone "Portugal" for 495 cents of "Euro"
    When "Bob" chooses the shipping option "Post" for the cart of "Bob"
    Then the cart shipping method addition of "Bob" is refused with 409 "shipping-option-not-available"

  Scenario: Another shipping option replaces the one of its shipping profile
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    And "Ada" created the shipping option "Express" of the shipping profile "Parcels" to the service zone "Spain" for 995 cents of "Euro"
    And "Bob" chose the shipping option "Courier" for the cart of "Bob"
    When "Bob" chooses the shipping option "Express" for the cart of "Bob"
    Then the cart of "Bob" has only the shipping method "Express"
    And the cart of "Bob" costs 3095 cents of "Euro"

  Scenario: A user removes a shipping method
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    And "Bob" chose the shipping option "Courier" for the cart of "Bob"
    When "Bob" removes the shipping method "Courier" from the cart of "Bob"
    Then the cart shipping method deletion of "Bob" succeeds with 204
    And the cart of "Bob" has no shipping methods
    And "Plain shirt" in the cart of "Bob" soon has only the issue "shipping-method-missing"

  Scenario: A cleared shipping address leaves the shipping method without a place to go
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    And "Bob" chose the shipping option "Courier" for the cart of "Bob"
    When "Bob" clears the shipping address of the cart of "Bob"
    Then the cart update of "Bob" succeeds with 204
    And the shipping method "Courier" in the cart of "Bob" soon has only the issue "shipping-address-not-covered"

  Scenario: A deleted shipping option leaves its shipping method with an issue
    Given "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    And "Bob" chose the shipping option "Courier" for the cart of "Bob"
    When "Ada" deletes the shipping option "Courier"
    Then the shipping method "Courier" in the cart of "Bob" soon has only the issue "shipping-option-not-found"
