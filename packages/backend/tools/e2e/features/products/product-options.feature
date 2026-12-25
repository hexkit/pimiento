Feature: Product options

  An admin, or a manager of the store, creates, changes, deletes and lists the
  product options of a store. The products of the store share them, a product may
  also have its own, and an option stays while a product uses it.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a product option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the product option "Size" of the store "Corner shop" with the values "S" and "M"
    Then the product option creation of "Alice" succeeds with 201

  Scenario: The values of a product option keep their order
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    Then the product option "Size" is titled "Size" for "Ada"
    And the product option "Size" has only the values "S" and "M" for "Ada"

  Scenario: A product option cannot repeat a value
    When "Ada" creates the product option "Size" of the store "Corner shop" with the values "S" and "S"
    Then the product option creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A store manager renames a product option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Alice" renames the product option "Size" to "Shirt size"
    Then the product option update of "Alice" succeeds with 200
    And the product option "Size" is titled "Shirt size" for "Alice"
    And the product option "Size" has only the values "S" and "M" for "Alice"

  Scenario: A store manager changes the values of a product option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Alice" keeps only the value "S" of the product option "Size" and adds the value "L"
    Then the product option update of "Alice" succeeds with 200
    And the product option "Size" has only the values "S" and "L" for "Alice"

  Scenario: Two products of a store share a product option
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the option "Size"
    When "Ada" creates the product "Striped shirt" of the store "Corner shop" with the option "Size"
    Then the product creation of "Ada" succeeds with 201

  Scenario: A product cannot use a product option of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Ada" creates the product "Plain shirt" of the store "Market stall" with the option "Size"
    Then the product creation of "Ada" is refused with 404 "product-option-not-found"

  Scenario: A product option stays while a product uses it
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the option "Size"
    When "Ada" deletes the product option "Size"
    Then the product option deletion of "Ada" is refused with 409 "product-option-in-use"
    And the product option "Size" is titled "Size" for "Ada"

  Scenario: A value of a product option stays while a product offers it
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the option "Size"
    When "Ada" keeps only the value "S" of the product option "Size" and adds the value "L"
    Then the product option update of "Ada" is refused with 409 "product-option-in-use"
    And the product option "Size" has only the values "S" and "M" for "Ada"

  Scenario: A product keeps an option while one of its variants uses it
    Given "Ada" created the currency "Dollar"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the option "Size"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" removes the options of the product "Plain shirt"
    Then the product update of "Ada" is refused with 409 "product-option-in-use"

  Scenario: A product has its own option, which no other product shares
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with its own option "Fit" of the values "Slim" and "Loose"
    Then the product "Plain shirt" has only its own option "Fit" for "Ada"
    When "Ada" lists the product options that the products of the store "Corner shop" share
    Then the product option search of "Ada" finds only "Size"

  Scenario: The own option of a product goes away once the product stops using it
    Given "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with its own option "Fit" of the values "Slim" and "Loose"
    When "Ada" removes the options of the product "Plain shirt"
    And "Ada" lists the product options of the store "Corner shop"
    Then the product update of "Ada" succeeds with 200
    And the product option search of "Ada" finds only "Size"

  Scenario: A store manager deletes a product option
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Alice" deletes the product option "Size"
    Then the product option deletion of "Alice" succeeds with 204
    And the product option "Size" is not found by "Alice"

  Scenario: A store manager lists and searches the product options of a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product option "Colour" of the store "Corner shop" with the values "Red" and "Blue"
    When "Alice" lists the product options of the store "Corner shop"
    Then the product option search of "Alice" finds "Colour" and "Size", in that order
    When "Alice" searches the product options of the store "Corner shop" by "COL"
    Then the product option search of "Alice" finds only "Colour"

  Scenario: A product option is not reached through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Ada" deletes the product option "Size" through the store "Market stall"
    Then the product option deletion of "Ada" is refused with 404 "product-option-not-found"

  Scenario: A manager of another store cannot reach the product options of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    When "Alice" creates the product option "Colour" of the store "Corner shop" with the values "Red" and "Blue"
    And "Alice" lists the product options of the store "Corner shop"
    And "Alice" renames the product option "Size" to "Shirt size"
    And "Alice" deletes the product option "Size"
    Then the product option creation of "Alice" is refused with 403 "forbidden"
    And the product option search of "Alice" is refused with 403 "forbidden"
    And the product option update of "Alice" is refused with 403 "forbidden"
    And the product option deletion of "Alice" is refused with 403 "forbidden"
