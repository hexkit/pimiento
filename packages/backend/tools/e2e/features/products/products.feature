Feature: Products

  An admin, or a manager of the store, creates, changes, deletes and lists the
  products of a store. Each one has its own handle in the store, and may be under
  the categories, tags and type of that store.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the product "Plain shirt" of the store "Corner shop"
    Then the product creation of "Alice" succeeds with 201

  Scenario: A new product is a draft with a handle built from its title
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    Then the product "Plain shirt" is titled "Plain shirt" for "Ada"
    And the product "Plain shirt" is "draft" for "Ada"
    And the product "Plain shirt" has the handle "plain-shirt" for "Ada"

  Scenario: A product needs a title
    When "Ada" creates the product "" of the store "Corner shop"
    Then the product creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A product needs a store that exists
    When "Ada" creates the product "Plain shirt" of an unknown store
    Then the product creation of "Ada" is refused with 404 "store-not-found"

  Scenario: Two products of a store cannot have the same handle
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" creates the product "Another shirt" of the store "Corner shop" with the handle "plain-shirt"
    Then the product creation of "Ada" is refused with 409 "product-handle-already-used"

  Scenario: A product cannot take the handle of another one
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" created the product "Striped shirt" of the store "Corner shop"
    When "Ada" changes the handle of the product "Striped shirt" to "plain-shirt"
    Then the product update of "Ada" is refused with 409 "product-handle-already-used"
    And the product "Striped shirt" has the handle "striped-shirt" for "Ada"

  Scenario: Two stores have products with the same handle
    Given "Ada" created the store "Market stall"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" creates the product "Plain shirt" of the store "Market stall"
    Then the product creation of "Ada" succeeds with 201

  Scenario: A store manager renames a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" renames the product "Plain shirt" to "Basic shirt"
    Then the product update of "Alice" succeeds with 200
    And the product "Plain shirt" is titled "Basic shirt" for "Alice"
    And the product "Plain shirt" has the handle "plain-shirt" for "Alice"

  Scenario: A store manager publishes a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" publishes the product "Plain shirt"
    Then the product update of "Alice" succeeds with 200
    And the product "Plain shirt" is "published" for "Alice"

  Scenario: The description of a product is written, then cleared
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" describes the product "Plain shirt" as "Soft cotton"
    Then the product "Plain shirt" is described as "Soft cotton" for "Ada"
    When "Ada" clears the description of the product "Plain shirt"
    Then the product update of "Ada" succeeds with 200
    And the product "Plain shirt" has no description for "Ada"
    And the product "Plain shirt" is titled "Plain shirt" for "Ada"

  Scenario: A store manager classifies a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product category "Shirts" of the store "Corner shop"
    And "Alice" created the product tag "summer" of the store "Corner shop"
    And "Alice" created the product type "clothing" of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" classifies the product "Plain shirt" under the category "Shirts", the tag "summer" and the type "clothing"
    Then the product update of "Alice" succeeds with 200
    And the product "Plain shirt" is under the category "Shirts", the tag "summer" and the type "clothing" for "Alice"

  Scenario: A store manager adds and removes one category of a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product category "Clothes" of the store "Corner shop"
    And "Alice" created the product category "Outlet" of the store "Corner shop"
    And "Alice" created the product category "Shirts" of the store "Corner shop" under "Clothes"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    And "Alice" put the product "Plain shirt" in the categories "Clothes" and "Outlet"
    When "Alice" adds the product "Plain shirt" to the category "Shirts"
    Then the product update of "Alice" succeeds with 200
    When "Alice" removes the product "Plain shirt" from the category "Clothes"
    Then the product update of "Alice" succeeds with 200
    When "Alice" lists the product categories of the product "Plain shirt"
    Then the product category search of "Alice" finds "Outlet" and "Shirts", in that order

  Scenario: A store manager adds and removes one tag of a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product tag "summer" of the store "Corner shop"
    And "Alice" created the product tag "winter" of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" tags the product "Plain shirt" as "winter"
    And "Alice" tags the product "Plain shirt" as "summer"
    Then the product update of "Alice" succeeds with 200
    When "Alice" lists each product tag of the product "Plain shirt"
    Then the product tag search of "Alice" finds "summer" and "winter", in that order
    When "Alice" removes the tag "winter" of the product "Plain shirt"
    And "Alice" lists each product tag of the product "Plain shirt"
    Then the product tag search of "Alice" finds only "summer"

  Scenario: A product cannot be added to a category of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product category "Shirts" of the store "Market stall"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" adds the product "Plain shirt" to the category "Shirts"
    Then the product update of "Ada" is refused with 404 "product-category-not-found"
    And the product "Plain shirt" has no category, tag or type for "Ada"

  Scenario: A product cannot be under a category of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product category "Shirts" of the store "Market stall"
    And "Ada" created the product tag "summer" of the store "Corner shop"
    And "Ada" created the product type "clothing" of the store "Corner shop"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" classifies the product "Plain shirt" under the category "Shirts", the tag "summer" and the type "clothing"
    Then the product update of "Ada" is refused with 404 "product-category-not-found"
    And the product "Plain shirt" has no category, tag or type for "Ada"

  Scenario: A product outlives its category, tag and type
    Given "Ada" created the product category "Shirts" of the store "Corner shop"
    And "Ada" created the product tag "summer" of the store "Corner shop"
    And "Ada" created the product type "clothing" of the store "Corner shop"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" classified the product "Plain shirt" under the category "Shirts", the tag "summer" and the type "clothing"
    When "Ada" deletes the product category "Shirts"
    And "Ada" deletes the product tag "summer"
    And "Ada" deletes the product type "clothing"
    Then the product category deletion of "Ada" succeeds with 204
    And the product tag deletion of "Ada" succeeds with 204
    And the product type deletion of "Ada" succeeds with 204
    And the product "Plain shirt" has no category, tag or type for "Ada"

  Scenario: A product keeps the shipping profile it was created with
    Given "Ada" created the shipping profile "Standard" of the store "Corner shop"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the shipping profile "Standard"
    Then the product "Plain shirt" ships with the shipping profile "Standard" for "Ada"

  Scenario: A product cannot ship with a shipping profile of another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the shipping profile "Standard" of the store "Market stall"
    When "Ada" creates the product "Plain shirt" of the store "Corner shop" with the shipping profile "Standard"
    Then the product creation of "Ada" is refused with 404 "shipping-profile-not-found"

  Scenario: A product outlives its shipping profile
    Given "Ada" created the shipping profile "Standard" of the store "Corner shop"
    And "Ada" created the product "Plain shirt" of the store "Corner shop" with the shipping profile "Standard"
    When "Ada" deletes the shipping profile "Standard"
    Then the shipping profile deletion of "Ada" succeeds with 204
    And the product "Plain shirt" soon has no shipping profile for "Ada"

  Scenario: A store manager deletes a product
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" deletes the product "Plain shirt"
    Then the product deletion of "Alice" succeeds with 204
    And the product "Plain shirt" is not found by "Alice"

  Scenario: A store manager lists the products of a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the store "Market stall"
    And "Alice" created the product "Striped shirt" of the store "Corner shop"
    And "Alice" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" created the product "Woollen hat" of the store "Market stall"
    When "Alice" lists the products of the store "Corner shop"
    Then the product search of "Alice" succeeds with 200
    And the product search of "Alice" finds "Plain shirt" and "Striped shirt", in that order

  Scenario: Products are searched by part of their title
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" created the product "Woollen hat" of the store "Corner shop"
    When "Ada" searches the products of the store "Corner shop" by "SHIR"
    Then the product search of "Ada" finds only "Plain shirt"

  Scenario: A product search needs 3 characters of the title
    When "Ada" searches the products of the store "Corner shop" by "sh"
    Then the product search of "Ada" is refused with 400 "invalid-request"

  Scenario: Products are listed by status
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" created the product "Woollen hat" of the store "Corner shop"
    And "Ada" published the product "Plain shirt"
    When "Ada" lists the products of the store "Corner shop" that are "published" or "rejected"
    Then the product search of "Ada" finds only "Plain shirt"
    When "Ada" lists the products of the store "Corner shop" that are "draft" or "published"
    Then the product search of "Ada" finds "Plain shirt" and "Woollen hat", in that order

  Scenario: Products are read by their identifiers
    Given "Ada" created the product "Plain shirt" of the store "Corner shop"
    And "Ada" created the product "Striped shirt" of the store "Corner shop"
    And "Ada" created the product "Woollen hat" of the store "Corner shop"
    When "Ada" reads the products "Woollen hat" and "Plain shirt" of the store "Corner shop" by their identifiers
    Then the product search of "Ada" finds "Plain shirt" and "Woollen hat", in that order

  Scenario: A product is not reached through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Ada" renames the product "Plain shirt" to "Basic shirt" through the store "Market stall"
    And "Ada" deletes the product "Plain shirt" through the store "Market stall"
    Then the product update of "Ada" is refused with 404 "product-not-found"
    And the product deletion of "Ada" is refused with 404 "product-not-found"
    And the product "Plain shirt" is titled "Plain shirt" for "Ada"

  Scenario: A manager of another store cannot reach the products of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the product "Plain shirt" of the store "Corner shop"
    When "Alice" creates the product "Striped shirt" of the store "Corner shop"
    And "Alice" lists the products of the store "Corner shop"
    And "Alice" renames the product "Plain shirt" to "Basic shirt"
    And "Alice" deletes the product "Plain shirt"
    Then the product creation of "Alice" is refused with 403 "forbidden"
    And the product search of "Alice" is refused with 403 "forbidden"
    And the product update of "Alice" is refused with 403 "forbidden"
    And the product deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list products
    Given "Bob" has no account
    When "Bob" lists the products of the store "Corner shop"
    Then the product search of "Bob" is refused with 401 "authentication-required"

  Scenario: A product has the most specific tax class of its categories
    Given "Ada" created the tax class "Bags" of the store "Corner shop"
    And "Ada" created the tax class "Notebooks" of the store "Corner shop"
    And "Ada" created the product category "Gifts" of the store "Corner shop" with the tax class "Bags"
    And "Ada" created the product category "Paper" of the store "Corner shop"
    And "Ada" created the product category "Writing" of the store "Corner shop" under "Paper"
    And "Ada" created the product "Gift notebook" of the store "Corner shop"
    Then the product "Gift notebook" has no tax class for "Ada"
    Given "Ada" put the product "Gift notebook" in the categories "Gifts" and "Writing"
    Then the product "Gift notebook" has the tax class "Bags" from the category "Gifts" for "Ada"
    When "Ada" sets the tax class of the product category "Writing" to "Notebooks"
    Then the product "Gift notebook" has the tax class "Notebooks" from the category "Writing" for "Ada"
    When "Ada" deletes the product category "Writing"
    Then the product category deletion of "Ada" succeeds with 204
    And the product "Gift notebook" has the tax class "Bags" from the category "Gifts" for "Ada"
