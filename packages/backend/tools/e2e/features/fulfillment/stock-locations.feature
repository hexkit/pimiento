Feature: Stock locations

  An admin, or a manager of the store, creates, updates and deletes the stock
  locations of a store, the places its goods leave from, lists them, and searches
  them by at least 3 characters of the name. A stock location that a fulfillment
  set names is not deleted. Nobody else reads them, and a manager never reaches
  the stock locations of a store they do not manage.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a stock location
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the stock location "Warehouse" of the store "Corner shop"
    Then the stock location creation of "Alice" succeeds with 201

  Scenario: An admin creates a stock location
    When "Ada" creates the stock location "Warehouse" of the store "Corner shop"
    Then the stock location creation of "Ada" succeeds with 201

  Scenario: A stock location needs a province when its country has any
    When "Ada" creates the stock location "Warehouse" of the store "Corner shop" in the country "ES" without a province
    Then the stock location creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A stock location needs no province when its country has none
    When "Ada" creates the stock location "Aruba" of the store "Corner shop" in the country "AW" without a province
    Then the stock location creation of "Ada" succeeds with 201

  Scenario: A stock location needs an assigned country
    When "Ada" creates the stock location "Nowhere" of the store "Corner shop" in the country "XX" without a province
    Then the stock location creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A store manager renames a stock location
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    When "Alice" renames the stock location "Warehouse" to "Depot"
    Then the stock location update of "Alice" succeeds with 200
    And the stock location "Warehouse" is named "Depot" for "Alice"

  Scenario: A new address replaces the whole address
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    When "Alice" moves the stock location "Warehouse" to "Oude School 1" in the country "AW"
    Then the stock location update of "Alice" succeeds with 200
    And the stock location update of "Alice" answers "Oude School 1" in the country "AW", and nothing else of the address

  Scenario: A store manager deletes a stock location
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    When "Alice" deletes the stock location "Warehouse"
    Then the stock location deletion of "Alice" succeeds with 204
    And the stock location "Warehouse" is not found by "Alice"

  Scenario: A stock location that a fulfillment set names is not deleted
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    When "Alice" deletes the stock location "Warehouse"
    Then the stock location deletion of "Alice" is refused with 409 "stock-location-in-use"
    And the stock location "Warehouse" is named "Warehouse" for "Alice"

  Scenario: A store manager lists the fulfillment sets that a stock location serves
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    And "Alice" created the stock location "Depot" of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    And "Alice" created the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Depot"
    When "Alice" lists the fulfillment sets of the store "Corner shop" from the stock location "Depot"
    Then the fulfillment set search of "Alice" succeeds with 200
    And the fulfillment set search of "Alice" finds only "Store pickup"

  Scenario: A store manager moves a fulfillment set to another stock location
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    And "Alice" created the stock location "Depot" of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    When "Alice" moves the fulfillment set "Home delivery" to the stock location "Depot"
    And "Alice" deletes the stock location "Warehouse"
    Then the fulfillment set update of "Alice" succeeds with 200
    And the fulfillment set update of "Alice" answers the stock location "Depot"
    And the stock location deletion of "Alice" succeeds with 204

  Scenario: A fulfillment set never leaves from a stock location of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    And "Ada" created the stock location "Stall" of the store "Market stall"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    When "Ada" creates the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Stall"
    And "Ada" moves the fulfillment set "Home delivery" to the stock location "Stall"
    Then the fulfillment set creation of "Ada" is refused with 404 "stock-location-not-found"
    And the fulfillment set update of "Ada" is refused with 404 "stock-location-not-found"

  Scenario: A manager of another store cannot rename a fulfillment set through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    When "Alice" renames the fulfillment set "Home delivery" to "Mine" through the store "Market stall"
    Then the fulfillment set update of "Alice" is refused with 404 "fulfillment-set-not-found"

  Scenario: A manager of another store cannot change a stock location through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    When "Alice" renames the stock location "Warehouse" to "Depot" through the store "Market stall"
    And "Alice" deletes the stock location "Warehouse" through the store "Market stall"
    Then the stock location update of "Alice" is refused with 404 "stock-location-not-found"
    And the stock location deletion of "Alice" is refused with 404 "stock-location-not-found"
    And the stock location "Warehouse" is named "Warehouse" for "Ada"

  Scenario: A manager of another store cannot reach the stock locations of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    When "Alice" lists the stock locations of the store "Corner shop"
    And "Alice" renames the stock location "Warehouse" to "Depot"
    And "Alice" deletes the stock location "Warehouse"
    Then the stock location search of "Alice" is refused with 403 "forbidden"
    And the stock location update of "Alice" is refused with 403 "forbidden"
    And the stock location deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A member who manages no store cannot create a stock location
    When "Alice" creates the stock location "Warehouse" of the store "Corner shop"
    Then the stock location creation of "Alice" is refused with 403 "forbidden"

  Scenario: An anonymous shopper cannot list stock locations
    When "Bob" lists the stock locations of the store "Corner shop"
    Then the stock location search of "Bob" is refused with 401 "authentication-required"

  Scenario: An admin cannot create a stock location of an unknown store
    When "Ada" creates a stock location of an unknown store
    Then the stock location creation of "Ada" is refused with 404 "store-not-found"

  Scenario: A store manager lists the stock locations of the store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    And "Alice" created the stock location "Depot" of the store "Corner shop"
    And "Ada" created the stock location "Stall" of the store "Market stall"
    When "Alice" lists the stock locations of the store "Corner shop"
    Then the stock location search of "Alice" succeeds with 200
    And the stock location search of "Alice" finds "Depot" and "Warehouse", in that order

  Scenario: A store manager reads a stock location by its identifier
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Warehouse" of the store "Corner shop"
    And "Alice" created the stock location "Depot" of the store "Corner shop"
    When "Alice" reads the stock location "Depot" by its identifier
    Then the stock location search of "Alice" succeeds with 200
    And the stock location search of "Alice" finds only "Depot"

  Scenario: A store manager searches the stock locations of the store by name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the stock location "Northern warehouse" of the store "Corner shop"
    And "Alice" created the stock location "Depot" of the store "Corner shop"
    And "Alice" created the stock location "Airport warehouse" of the store "Corner shop"
    When "Alice" searches the stock locations of the store "Corner shop" by "WAREHOUSE"
    Then the stock location search of "Alice" succeeds with 200
    And the stock location search of "Alice" finds "Airport warehouse" and "Northern warehouse", in that order

  Scenario: A search needs at least 3 characters of the name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" searches the stock locations of the store "Corner shop" by "st"
    Then the stock location search of "Alice" is refused with 400 "invalid-request"
