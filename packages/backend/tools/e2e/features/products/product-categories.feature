Feature: Product categories

  An admin, or a manager of the store, creates, changes, deletes and lists the
  product categories of a store. A category may be under another one of the same
  store, never under itself or its own children, and stays while it has children.
  It may name a tax class of the store, which the categories below it inherit.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a product category
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the product category "Clothes" of the store "Corner shop"
    Then the product category creation of "Alice" succeeds with 201

  Scenario: A product category is under another one
    Given "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    Then the product category "Shirts" is under "Clothes" for "Ada"
    And the product category "Clothes" is at the top for "Ada"
    And the product category "Shirts" has the path "Clothes" for "Ada"

  Scenario: A product category cannot be under one of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Ada" creates the product category "Shirts" of the store "Market stall" under "Clothes"
    Then the product category creation of "Ada" is refused with 404 "product-category-not-found"

  Scenario: Two product categories of a store cannot have the same handle
    Given "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Ada" creates the product category "Clothes" of the store "Corner shop"
    Then the product category creation of "Ada" is refused with 409 "product-category-handle-already-used"

  Scenario: A store manager renames a product category
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    When "Alice" renames the product category "Shirts" to "Tops"
    Then the product category update of "Alice" succeeds with 200
    And the product category "Shirts" is named "Tops" for "Alice"
    And the product category "Shirts" is under "Clothes" for "Alice"

  Scenario: A store manager moves a product category
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    And "Ada" created the product category "Outlet" of the store "Corner shop"
    When "Alice" moves the product category "Shirts" under "Outlet"
    Then the product category update of "Alice" succeeds with 200
    And the product category "Shirts" is under "Outlet" for "Alice"
    When "Alice" moves the product category "Shirts" to the top
    Then the product category update of "Alice" succeeds with 200
    And the product category "Shirts" is at the top for "Alice"

  Scenario: A product category cannot move under its own child
    Given "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    When "Ada" moves the product category "Clothes" under "Shirts"
    Then the product category update of "Ada" is refused with 409 "invalid-product-category-parent"
    And the product category "Clothes" is at the top for "Ada"

  Scenario: A product category stays while it has children
    Given "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    When "Ada" deletes the product category "Clothes"
    Then the product category deletion of "Ada" is refused with 409 "product-category-has-children"
    And the product category "Clothes" is named "Clothes" for "Ada"

  Scenario: A store manager deletes a product category
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Alice" deletes the product category "Clothes"
    Then the product category deletion of "Alice" succeeds with 204
    And the product category "Clothes" is not found by "Alice"

  Scenario: A store manager lists and searches the product categories of a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "Hats" of the store "Corner shop"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Alice" lists the product categories of the store "Corner shop"
    Then the product category search of "Alice" finds "Clothes" and "Hats", in that order
    When "Alice" searches the product categories of the store "Corner shop" by "LOTH"
    Then the product category search of "Alice" finds only "Clothes"

  Scenario: A store manager lists the product categories under another one
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    And "Ada" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    And "Ada" created the product category "Polo shirts" of the store "Corner shop" under "Shirts"
    When "Alice" lists the product categories under "Clothes"
    Then the product category search of "Alice" finds only "Shirts"

  Scenario: Spaces around the name of a product category are dropped
    Given "Ada" created the product category " TV " of the store "Corner shop"
    When "Ada" searches the product categories of the store "Corner shop" by the exact name "tv"
    Then the product category search of "Ada" finds only " TV "
    And the product category " TV " is named "TV" for "Ada"

  Scenario: A store manager finds a product category by a name of two letters
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product category "TV" of the store "Corner shop"
    And "Ada" created the product category "TV stands" of the store "Corner shop"
    When "Alice" searches the product categories of the store "Corner shop" by the exact name "tv"
    Then the product category search of "Alice" finds only "TV"

  Scenario: A product category is not reached through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Ada" deletes the product category "Clothes" through the store "Market stall"
    Then the product category deletion of "Ada" is refused with 404 "product-category-not-found"

  Scenario: A manager of another store cannot reach the product categories of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the product category "Clothes" of the store "Corner shop"
    When "Alice" creates the product category "Hats" of the store "Corner shop"
    And "Alice" lists the product categories of the store "Corner shop"
    And "Alice" renames the product category "Clothes" to "Garments"
    And "Alice" deletes the product category "Clothes"
    Then the product category creation of "Alice" is refused with 403 "forbidden"
    And the product category search of "Alice" is refused with 403 "forbidden"
    And the product category update of "Alice" is refused with 403 "forbidden"
    And the product category deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A store manager sets the tax class of a product category
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax class "Clothing" of the store "Corner shop"
    And "Alice" created the product category "Clothes" of the store "Corner shop"
    And "Alice" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    Then the product category "Clothes" has no tax class for "Alice"
    When "Alice" sets the tax class of the product category "Clothes" to "Clothing"
    Then the product category update of "Alice" succeeds with 200
    And the product category "Clothes" has the tax class "Clothing" from "Clothes" for "Alice"
    And the product category "Shirts" has the tax class "Clothing" from "Clothes" for "Alice"

  Scenario: The own tax class of a product category wins over an inherited one
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the tax class "Notebooks" of the store "Corner shop"
    And "Ada" created the product category "Paper" of the store "Corner shop" with the tax class "Books"
    And "Ada" created the product category "Writing" of the store "Corner shop" under "Paper"
    When "Ada" sets the tax class of the product category "Writing" to "Notebooks"
    Then the product category "Writing" has the tax class "Notebooks" from "Writing" for "Ada"
    When "Ada" clears the tax class of the product category "Writing"
    Then the product category update of "Ada" succeeds with 200
    And the product category "Writing" has the tax class "Books" from "Paper" for "Ada"

  Scenario: A renamed product category keeps its tax class
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the product category "Paper" of the store "Corner shop" with the tax class "Books"
    When "Ada" renames the product category "Paper" to "Stationery"
    Then the product category "Paper" has the tax class "Books" from "Paper" for "Ada"

  Scenario: A product category cannot have a tax class of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the tax class "Books" of the store "Market stall"
    And "Ada" created the product category "Paper" of the store "Corner shop"
    When "Ada" creates the product category "Books" of the store "Corner shop" with the tax class "Books"
    And "Ada" sets the tax class of the product category "Paper" to "Books"
    Then the product category creation of "Ada" is refused with 404 "tax-class-not-found"
    And the product category update of "Ada" is refused with 404 "tax-class-not-found"
    And the product category "Paper" has no tax class for "Ada"

  Scenario: A product category outlives its tax class
    Given "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the tax class "Notebooks" of the store "Corner shop"
    And "Ada" created the product category "Paper" of the store "Corner shop" with the tax class "Books"
    And "Ada" created the product category "Writing" of the store "Corner shop" under "Paper"
    And "Ada" sets the tax class of the product category "Writing" to "Notebooks"
    When "Ada" deletes the tax class "Notebooks"
    Then the tax class deletion of "Ada" succeeds with 204
    And the product category "Writing" soon has no tax class of its own for "Ada"
    And the product category "Writing" has the tax class "Books" from "Paper" for "Ada"
    When "Ada" sets the tax class of the product category "Writing" to "Notebooks"
    Then the product category update of "Ada" is refused with 404 "tax-class-not-found"
