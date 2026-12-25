Feature: Product variants

  An admin, or a manager of the store, creates, changes, deletes and lists the
  variants of a product. Each one has one value of every option of the product,
  no two have the same values, and its prices go away with it.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Dollar"
    And "Ada" created the product option "Size" of the store "Corner shop" with the values "S" and "M"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the option "Size"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a variant
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    Then the product variant creation of "Alice" succeeds with 201

  Scenario: A variant keeps the price and the option value it was created with
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    Then the variant "Small" costs only 1050 cents of "Dollar" for "Ada"
    And the variant "Small" has the "Size" "S" for "Ada"

  Scenario: A variant needs a value of every option of its product
    When "Ada" creates the variant "Small" of the product "Plain shirt" without option values
    Then the product variant creation of "Ada" is refused with 422 "invalid-product-variant-options"

  Scenario: A variant cannot lose the value of an option of its product
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" removes the option values of the variant "Small"
    Then the product variant update of "Ada" is refused with 422 "invalid-product-variant-options"
    And the variant "Small" has the "Size" "S" for "Ada"

  Scenario: Two variants of a product cannot have the same option values
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" creates the variant "Another small" of the product "Plain shirt" with the "Size" "S" for 899 cents of "Dollar"
    Then the product variant creation of "Ada" is refused with 409 "product-variant-options-already-used"

  Scenario: A variant cannot take the option values of another one
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    And "Ada" created the variant "Medium" of the product "Plain shirt" with the "Size" "M" for 1050 cents of "Dollar"
    When "Ada" changes the variant "Medium" to the "Size" "S"
    Then the product variant update of "Ada" is refused with 409 "product-variant-options-already-used"
    And the variant "Medium" has the "Size" "M" for "Ada"

  Scenario: Two variants of a store cannot have the same stock code
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    And "Ada" created the variant "Medium" of the product "Plain shirt" with the "Size" "M" for 1050 cents of "Dollar"
    And "Ada" gave the variant "Small" the stock code "SHIRT-1"
    When "Ada" gives the variant "Medium" the stock code "SHIRT-1"
    Then the product variant update of "Ada" is refused with 409 "product-variant-code-already-used"

  Scenario: The stock code of a variant is cleared
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    And "Ada" gave the variant "Small" the stock code "SHIRT-1"
    When "Ada" clears the stock code of the variant "Small"
    Then the product variant update of "Ada" succeeds with 200
    And the variant "Small" has no stock code for "Ada"
    And the variant "Small" costs only 1050 cents of "Dollar" for "Ada"

  Scenario: A variant needs a currency that exists
    When "Ada" creates the variant "Small" of the product "Plain shirt" with the "Size" "S" in an unknown currency
    Then the product variant creation of "Ada" is refused with 404 "currency-not-found"

  Scenario: A store manager renames a variant
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Alice" renames the variant "Small" to "Little"
    Then the product variant update of "Alice" succeeds with 200
    And the variant "Small" is titled "Little" for "Alice"
    And the variant "Small" costs only 1050 cents of "Dollar" for "Alice"

  Scenario: A store manager changes the price of a variant
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Alice" prices the variant "Small" at 899 cents of "Euro"
    Then the product variant update of "Alice" succeeds with 200
    And the variant "Small" costs only 899 cents of "Euro" for "Alice"

  Scenario: A currency stays while a variant uses it
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" deletes the currency "Dollar"
    Then the currency deletion of "Ada" is refused with 409 "currency-in-use"

  Scenario: Deleting a variant deletes its prices
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Alice" deletes the variant "Small"
    Then the product variant deletion of "Alice" succeeds with 204
    And the variant "Small" is not found by "Alice"
    And the currency "Dollar" is soon free for "Ada" to delete

  Scenario: Deleting a product deletes the prices of its variants
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" deletes the product "Plain shirt"
    Then the product deletion of "Ada" succeeds with 204
    And the currency "Dollar" is soon free for "Ada" to delete

  Scenario: Deleting a store deletes the prices of its variants
    Given "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" deletes the store "Corner shop"
    Then the store deletion of "Ada" succeeds with 204
    And the currency "Dollar" is soon free for "Ada" to delete

  Scenario: A store manager lists the variants of a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    And "Ada" created the variant "Medium" of the product "Plain shirt" with the "Size" "M" for 1050 cents of "Dollar"
    When "Alice" lists the variants of the product "Plain shirt"
    Then the product variant search of "Alice" succeeds with 200
    And the product variant search of "Alice" finds "Medium" and "Small", in that order

  Scenario: A product without variants lists none
    When "Ada" lists the variants of the product "Plain shirt"
    Then the product variant search of "Ada" succeeds with 200
    And the product variant search of "Ada" finds nothing

  Scenario: The variants of a product are not listed through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" lists the variants of the product "Plain shirt" through the store "Market stall"
    Then the product variant search of "Ada" is refused with 404 "product-not-found"

  Scenario: A variant is not reached through another product
    Given "Ada" created the product "Woollen hat" of the store "Corner shop"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Ada" deletes the variant "Small" through the product "Woollen hat"
    Then the product variant deletion of "Ada" is refused with 404 "product-variant-not-found"
    And the variant "Small" is titled "Small" for "Ada"

  Scenario: A manager of another store cannot reach the variants of a product
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the variant "Small" of the product "Plain shirt" with the "Size" "S" for 1050 cents of "Dollar"
    When "Alice" creates the variant "Medium" of the product "Plain shirt" with the "Size" "M" for 1050 cents of "Dollar"
    And "Alice" lists the variants of the product "Plain shirt"
    And "Alice" renames the variant "Small" to "Little"
    And "Alice" deletes the variant "Small"
    Then the product variant creation of "Alice" is refused with 403 "forbidden"
    And the product variant search of "Alice" is refused with 403 "forbidden"
    And the product variant update of "Alice" is refused with 403 "forbidden"
    And the product variant deletion of "Alice" is refused with 403 "forbidden"
