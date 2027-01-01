Feature: Shipping options

  An admin, or a manager of the store, creates, changes, deletes and lists the
  shipping options of a shipping profile. Each one delivers to a service zone of
  the store for its own prices, which go away with it.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the stock location "Corner shop warehouse" of the store "Corner shop"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Ada" added the service zone "Mainland" to the fulfillment set "Home delivery"
    And "Ada" created the shipping profile "Standard" of the store "Corner shop"
    And "Ada" created the currency "Dollar"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a shipping option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    Then the shipping option creation of "Alice" succeeds with 201

  Scenario: A shipping option keeps the price it was created with
    Given "Ada" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    Then the shipping option "Express" costs only 1050 cents of "Dollar" for "Ada"

  Scenario: A shipping option needs a currency that exists
    When "Ada" creates the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" in an unknown currency
    Then the shipping option creation of "Ada" is refused with 404 "currency-not-found"

  Scenario: A shipping option cannot deliver to a service zone of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the shipping profile "Fragile" of the store "Market stall"
    When "Ada" creates the shipping option "Express" of the shipping profile "Fragile" to the service zone "Mainland" for 1050 cents of "Dollar"
    Then the shipping option creation of "Ada" is refused with 404 "service-zone-not-found"

  Scenario: A store manager renames a shipping option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Alice" renames the shipping option "Express" to "Overnight"
    Then the shipping option update of "Alice" succeeds with 200
    And the shipping option "Express" is named "Overnight" for "Alice"
    And the shipping option "Express" costs only 1050 cents of "Dollar" for "Alice"

  Scenario: A store manager changes the price of a shipping option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Alice" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Alice" prices the shipping option "Express" at 899 cents of "Euro"
    Then the shipping option update of "Alice" succeeds with 200
    And the shipping option "Express" costs only 899 cents of "Euro" for "Alice"

  Scenario: A currency stays while a shipping option uses it
    Given "Ada" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Ada" deletes the currency "Dollar"
    Then the currency deletion of "Ada" is refused with 409 "currency-in-use"

  Scenario: Deleting a shipping option deletes its prices
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Alice" deletes the shipping option "Express"
    And "Ada" deletes the currency "Dollar"
    Then the shipping option deletion of "Alice" succeeds with 204
    And the shipping option "Express" is not found by "Alice"
    And the currency deletion of "Ada" succeeds with 204

  Scenario: Deleting a shipping profile deletes the prices of its shipping options
    Given "Ada" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Ada" deletes the shipping profile "Standard"
    And "Ada" deletes the currency "Dollar"
    Then the shipping profile deletion of "Ada" succeeds with 204
    And the currency deletion of "Ada" succeeds with 204

  Scenario: A store manager lists the shipping options of a shipping profile
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Fragile" of the store "Corner shop"
    And "Alice" created the shipping option "Standard post" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    And "Alice" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    And "Alice" created the shipping option "Glass" of the shipping profile "Fragile" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Alice" lists the shipping options of the shipping profile "Standard"
    Then the shipping option search of "Alice" succeeds with 200
    And the shipping option search of "Alice" finds "Express" and "Standard post", in that order

  Scenario: A shipping option is not reached through another shipping profile
    Given "Ada" created the shipping profile "Fragile" of the store "Corner shop"
    And "Ada" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Ada" deletes the shipping option "Express" through the shipping profile "Fragile"
    Then the shipping option deletion of "Ada" is refused with 404 "shipping-option-not-found"
    And the shipping option "Express" is named "Express" for "Ada"

  Scenario: A manager of another store cannot reach the shipping options of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the shipping option "Express" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    When "Alice" creates the shipping option "Overnight" of the shipping profile "Standard" to the service zone "Mainland" for 1050 cents of "Dollar"
    And "Alice" lists the shipping options of the shipping profile "Standard"
    And "Alice" renames the shipping option "Express" to "Overnight"
    And "Alice" deletes the shipping option "Express"
    Then the shipping option creation of "Alice" is refused with 403 "forbidden"
    And the shipping option search of "Alice" is refused with 403 "forbidden"
    And the shipping option update of "Alice" is refused with 403 "forbidden"
    And the shipping option deletion of "Alice" is refused with 403 "forbidden"
