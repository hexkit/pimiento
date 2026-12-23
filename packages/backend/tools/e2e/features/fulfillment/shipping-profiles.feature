Feature: Shipping profiles

  An admin, or a manager of the store, creates, renames and deletes the shipping
  profiles of a store, lists them, and searches them by at least 3 characters of
  the name. Nobody else reads them, and a manager never reaches the shipping
  profiles of a store they do not manage.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a shipping profile
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the shipping profile "Standard" of the store "Corner shop"
    Then the shipping profile creation of "Alice" succeeds with 201

  Scenario: An admin creates a shipping profile
    When "Ada" creates the shipping profile "Standard" of the store "Corner shop"
    Then the shipping profile creation of "Ada" succeeds with 201

  Scenario: A store manager renames a shipping profile
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Standard" of the store "Corner shop"
    When "Alice" renames the shipping profile "Standard" to "Oversized"
    Then the shipping profile renaming of "Alice" succeeds with 200
    And the shipping profile "Standard" is named "Oversized" for "Alice"

  Scenario: A store manager deletes a shipping profile
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Standard" of the store "Corner shop"
    When "Alice" deletes the shipping profile "Standard"
    Then the shipping profile deletion of "Alice" succeeds with 204
    And the shipping profile "Standard" is not found by "Alice"

  Scenario: A deleted shipping profile cannot be renamed
    Given "Ada" created the shipping profile "Standard" of the store "Corner shop"
    When "Ada" deletes the shipping profile "Standard"
    And "Ada" renames the shipping profile "Standard" to "Oversized"
    Then the shipping profile renaming of "Ada" is refused with 404 "shipping-profile-not-found"

  Scenario: A manager of another store cannot rename a shipping profile through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the shipping profile "Standard" of the store "Corner shop"
    When "Alice" renames the shipping profile "Standard" to "Oversized" through the store "Market stall"
    Then the shipping profile renaming of "Alice" is refused with 404 "shipping-profile-not-found"
    And the shipping profile "Standard" is named "Standard" for "Ada"

  Scenario: A manager of another store cannot delete a shipping profile through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the shipping profile "Standard" of the store "Corner shop"
    When "Alice" deletes the shipping profile "Standard" through the store "Market stall"
    Then the shipping profile deletion of "Alice" is refused with 404 "shipping-profile-not-found"
    And the shipping profile "Standard" is named "Standard" for "Ada"

  Scenario: A manager of another store cannot reach the shipping profiles of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the shipping profile "Standard" of the store "Corner shop"
    When "Alice" lists the shipping profiles of the store "Corner shop"
    And "Alice" renames the shipping profile "Standard" to "Oversized"
    And "Alice" deletes the shipping profile "Standard"
    Then the shipping profile search of "Alice" is refused with 403 "forbidden"
    And the shipping profile renaming of "Alice" is refused with 403 "forbidden"
    And the shipping profile deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A member who manages no store cannot create a shipping profile
    When "Alice" creates the shipping profile "Standard" of the store "Corner shop"
    Then the shipping profile creation of "Alice" is refused with 403 "forbidden"

  Scenario: A member who manages no store cannot list shipping profiles
    When "Alice" lists the shipping profiles of the store "Corner shop"
    Then the shipping profile search of "Alice" is refused with 403 "forbidden"

  Scenario: An admin cannot create a shipping profile of an unknown store
    When "Ada" creates a shipping profile of an unknown store
    Then the shipping profile creation of "Ada" is refused with 404 "store-not-found"

  Scenario: A store manager lists the shipping profiles of the store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Standard" of the store "Corner shop"
    And "Alice" created the shipping profile "Fragile" of the store "Corner shop"
    And "Ada" created the shipping profile "Oversized" of the store "Market stall"
    When "Alice" lists the shipping profiles of the store "Corner shop"
    Then the shipping profile search of "Alice" succeeds with 200
    And the shipping profile search of "Alice" finds "Fragile" and "Standard", in that order

  Scenario: A store manager reads a shipping profile by its identifier
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Standard" of the store "Corner shop"
    And "Alice" created the shipping profile "Fragile" of the store "Corner shop"
    When "Alice" reads the shipping profile "Fragile" by its identifier
    Then the shipping profile search of "Alice" succeeds with 200
    And the shipping profile search of "Alice" finds only "Fragile"

  Scenario: A store manager searches the shipping profiles of the store by name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the shipping profile "Oversized glass" of the store "Corner shop"
    And "Alice" created the shipping profile "Standard" of the store "Corner shop"
    And "Alice" created the shipping profile "Glass and ceramics" of the store "Corner shop"
    When "Alice" searches the shipping profiles of the store "Corner shop" by "GLASS"
    Then the shipping profile search of "Alice" succeeds with 200
    And the shipping profile search of "Alice" finds "Glass and ceramics" and "Oversized glass", in that order

  Scenario: A search needs at least 3 characters of the name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" searches the shipping profiles of the store "Corner shop" by "st"
    Then the shipping profile search of "Alice" is refused with 400 "invalid-request"
