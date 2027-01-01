Feature: Published products

  Anyone, with or without an account, reads a published product of a store: the
  name of its store, whether it can be sent, and its variants with their
  prices. A draft is as unknown to them as a product that does not exist.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the shipping profile "Parcels" of the store "Corner shop"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Euro"

  Scenario: A shopper without an account reads a published product
    When "Bob" reads the published product "Plain shirt"
    Then the published product read of "Bob" finds "Plain shirt" of the store "Corner shop", which can be sent

  Scenario: A product without a shipping profile cannot be sent
    Given "Ada" sells the product "Gift card" of the store "Corner shop" for 1050 cents of "Euro"
    When "Bob" reads the published product "Gift card"
    Then the published product read of "Bob" finds "Gift card" of the store "Corner shop", which cannot be sent

  Scenario: A shopper without an account reads the variants of a published product
    When "Bob" reads page 1 of the variants of the published product "Plain shirt"
    Then the published product variant read of "Bob" finds only "Plain shirt" at 1050 cents of "Euro"

  Scenario: A page past the last variant is empty
    When "Bob" reads page 2 of the variants of the published product "Plain shirt"
    Then the published product variant read of "Bob" finds nothing

  Scenario: A draft is not read
    Given "Ada" created the product "Striped shirt" of the store "Corner shop"
    When "Bob" reads the published product "Striped shirt"
    And "Bob" reads page 1 of the variants of the published product "Striped shirt"
    Then the published product read of "Bob" finds nothing
    And the published product variant read of "Bob" is refused with 404 "product-not-found"

  Scenario: A product back to draft is not read
    When "Ada" takes the product "Plain shirt" back to draft
    And "Bob" reads the published product "Plain shirt"
    And "Bob" reads page 1 of the variants of the published product "Plain shirt"
    Then the published product read of "Bob" finds nothing
    And the published product variant read of "Bob" is refused with 404 "product-not-found"

  Scenario: The published products of an unknown store are not read
    When "Bob" reads the published products of an unknown store
    Then the published product read of "Bob" is refused with 404 "store-not-found"
