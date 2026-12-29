Feature: Tax classes

  An admin, or a manager of the store, creates, renames and deletes the tax
  classes of a store, lists them, and searches them by at least 3 characters of
  the name. A tax class says what an item is for tax purposes, and a store has
  each name only once.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a tax class
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the tax class "Books" of the store "Corner shop"
    Then the tax class creation of "Alice" succeeds with 201

  Scenario: An admin creates a tax class
    When "Ada" creates the tax class "Books" of the store "Corner shop"
    Then the tax class creation of "Ada" succeeds with 201

  Scenario: A store has a tax class only once
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    When "Ada" creates the tax class "Books" of the store "Corner shop"
    Then the tax class creation of "Ada" is refused with 409 "tax-class-name-already-used"

  Scenario: Two stores have the same tax class
    Given "Ada" created the store "Market stall"
    And "Ada" created the tax class "Books" of the store "Corner shop"
    When "Ada" creates the tax class "Books" of the store "Market stall"
    Then the tax class creation of "Ada" succeeds with 201

  Scenario: A tax class needs a name
    When "Ada" creates the tax class "" of the store "Corner shop"
    Then the tax class creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A tax class needs a store that exists
    When "Ada" creates a tax class of an unknown store
    Then the tax class creation of "Ada" is refused with 404 "store-not-found"

  Scenario: A store manager renames a tax class
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax class "Books" of the store "Corner shop"
    When "Alice" renames the tax class "Books" to "Printed books"
    Then the tax class update of "Alice" succeeds with 200
    And the tax class "Books" is named "Printed books" for "Alice"

  Scenario: A tax class cannot take the name of another one
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the tax class "Clothing" of the store "Corner shop"
    When "Ada" renames the tax class "Clothing" to "Books"
    Then the tax class update of "Ada" is refused with 409 "tax-class-name-already-used"
    And the tax class "Clothing" is named "Clothing" for "Ada"

  Scenario: A store manager deletes a tax class
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax class "Books" of the store "Corner shop"
    When "Alice" deletes the tax class "Books"
    Then the tax class deletion of "Alice" succeeds with 204
    And the tax class "Books" is not found by "Alice"

  Scenario: A deleted tax class cannot be renamed
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    When "Ada" deletes the tax class "Books"
    And "Ada" renames the tax class "Books" to "Printed books"
    Then the tax class update of "Ada" is refused with 404 "tax-class-not-found"

  Scenario: A tax class that a tax rule uses cannot be deleted
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Ada" created the tax rule "Reduced" of the tax "Spanish VAT" with the rank 10 and a rate of 4% for the tax class "Books"
    When "Ada" deletes the tax class "Books"
    Then the tax class deletion of "Ada" is refused with 409 "tax-class-in-use"
    And the tax class "Books" is named "Books" for "Ada"

  Scenario: A store manager lists the tax classes of the store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax class "Clothing" of the store "Corner shop"
    And "Alice" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the tax class "Food" of the store "Market stall"
    When "Alice" lists the tax classes of the store "Corner shop"
    Then the tax class search of "Alice" succeeds with 200
    And the tax class search of "Alice" finds "Books" and "Clothing", in that order

  Scenario: A store manager searches the tax classes of the store by name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax class "Notebooks" of the store "Corner shop"
    And "Alice" created the tax class "Clothing" of the store "Corner shop"
    When "Alice" searches the tax classes of the store "Corner shop" by "BOOK"
    Then the tax class search of "Alice" succeeds with 200
    And the tax class search of "Alice" finds only "Notebooks"

  Scenario: A search needs at least 3 characters of the name
    When "Ada" searches the tax classes of the store "Corner shop" by "bo"
    Then the tax class search of "Ada" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot change a tax class through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the tax class "Books" of the store "Corner shop"
    When "Alice" renames the tax class "Books" to "Printed books" through the store "Market stall"
    And "Alice" deletes the tax class "Books" through the store "Market stall"
    Then the tax class update of "Alice" is refused with 404 "tax-class-not-found"
    And the tax class deletion of "Alice" is refused with 404 "tax-class-not-found"
    And the tax class "Books" is named "Books" for "Ada"

  Scenario: A member who does not manage the store cannot reach its tax classes
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    When "Alice" creates the tax class "Food" of the store "Corner shop"
    And "Alice" lists the tax classes of the store "Corner shop"
    And "Alice" renames the tax class "Books" to "Printed books"
    And "Alice" deletes the tax class "Books"
    Then the tax class creation of "Alice" is refused with 403 "forbidden"
    And the tax class search of "Alice" is refused with 403 "forbidden"
    And the tax class update of "Alice" is refused with 403 "forbidden"
    And the tax class deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list tax classes
    Given "Bob" has no account
    When "Bob" lists the tax classes of the store "Corner shop"
    Then the tax class search of "Bob" is refused with 401 "authentication-required"
