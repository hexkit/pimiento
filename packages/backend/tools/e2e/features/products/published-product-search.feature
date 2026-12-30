Feature: Published product search

  Anyone, with or without an account, searches the published products of every
  store, or of one store. The search forgives typos, a match in the title counts
  far more than one in the description, and products are sorted and filtered by
  their lowest price. It follows every change of a product shortly after it.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Dollar"

  Scenario: A shopper without an account finds a published product
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    Then "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "shirt"

  Scenario: A search forgives typos
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    Then "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "plian shrit"

  Scenario: A draft is not found until it is published
    Given "Ada" created the product "Striped shirt" of the store "Corner shop"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    Then "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "shirt"
    When "Ada" publishes the product "Striped shirt"
    Then "Bob" soon finds only "Striped shirt" in the store "Corner shop" by "striped"

  Scenario: A match in the title comes before one in the description
    Given "Ada" sells the product "Gift box" of the store "Corner shop" for 1050 cents of "Dollar"
    And "Ada" sells the product "Linen scarf" of the store "Corner shop" for 1050 cents of "Dollar"
    When "Ada" describes the product "Gift box" as "A linen scarf, a linen scarf ring and a linen scarf bag"
    Then "Bob" soon finds "Linen scarf" and "Gift box" in the store "Corner shop" by "linen scarf", in that order

  Scenario: A renamed product is found by its new title only
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    And "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "shirt"
    When "Ada" renames the product "Plain shirt" to "Basic trousers"
    Then "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "trousers"
    And "Bob" soon finds nothing in the store "Corner shop" by "shirt"

  Scenario: A deleted product is not found
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    And "Bob" soon finds only "Plain shirt" in the store "Corner shop" by "shirt"
    When "Ada" deletes the product "Plain shirt"
    Then "Bob" soon finds nothing in the store "Corner shop" by "shirt"

  Scenario: Products of every store are sorted by price
    Given "Ada" created the store "Market stall"
    And "Ada" sells the product "Wool hat" of the store "Corner shop" for 2000 cents of "Dollar"
    And "Ada" sells the product "Plain shirt" of the store "Market stall" for 1050 cents of "Dollar"
    Then "Bob" soon finds "Plain shirt" and "Wool hat" in every store from 0 to 5000 cents of "Dollar", cheapest first
    And "Bob" soon finds "Wool hat" and "Plain shirt" in every store from 0 to 5000 cents of "Dollar", most expensive first
    And "Bob" soon finds only "Wool hat" in the store "Corner shop" by "hat"

  Scenario: Products are filtered by price, and follow a price change
    Given "Ada" sells the product "Wool hat" of the store "Corner shop" for 2000 cents of "Dollar"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    Then "Bob" soon finds only "Plain shirt" in every store from 1000 to 1500 cents of "Dollar"
    When "Ada" prices the variant "Wool hat" at 999 cents of "Dollar"
    Then "Bob" soon finds only "Wool hat" in every store from 500 to 1000 cents of "Dollar"

  Scenario: The products of a deleted store are not found
    Given "Ada" sells the product "Plain shirt" of the store "Corner shop" for 1050 cents of "Dollar"
    And "Bob" soon finds only "Plain shirt" in every store from 1000 to 1500 cents of "Dollar"
    When "Ada" deletes the store "Corner shop"
    Then "Bob" soon finds nothing in every store from 1000 to 1500 cents of "Dollar"

  Scenario: The products of an unknown store cannot be searched
    When "Bob" searches the published products of an unknown store
    Then the published product search of "Bob" is refused with 404 "store-not-found"
