Feature: Product tags and product types

  An admin, or a manager of the store, creates, renames, deletes and lists the
  product tags and the product types of a store. A store has each tag and each
  type only once.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario Outline: A store manager creates a <kind>
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the <kind> "summer" of the store "Corner shop"
    Then the <kind> creation of "Alice" succeeds with 201

    Examples:
      | kind         |
      | product tag  |
      | product type |

  Scenario Outline: A store has a <kind> only once
    Given "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Ada" creates the <kind> "summer" of the store "Corner shop"
    Then the <kind> creation of "Ada" is refused with 409 "<code>"

    Examples:
      | kind         | code                            |
      | product tag  | product-tag-value-already-used  |
      | product type | product-type-value-already-used |

  Scenario Outline: A <kind> cannot take the name of another one
    Given "Ada" created the <kind> "summer" of the store "Corner shop"
    And "Ada" created the <kind> "winter" of the store "Corner shop"
    When "Ada" renames the <kind> "winter" to "summer"
    Then the <kind> update of "Ada" is refused with 409 "<code>"
    And the <kind> "winter" is named "winter" for "Ada"

    Examples:
      | kind         | code                            |
      | product tag  | product-tag-value-already-used  |
      | product type | product-type-value-already-used |

  Scenario Outline: Two stores have the same <kind>
    Given "Ada" created the store "Market stall"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Ada" creates the <kind> "summer" of the store "Market stall"
    Then the <kind> creation of "Ada" succeeds with 201

    Examples:
      | kind         |
      | product tag  |
      | product type |

  Scenario Outline: A store manager renames a <kind>
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Alice" renames the <kind> "summer" to "beach"
    Then the <kind> update of "Alice" succeeds with 200
    And the <kind> "summer" is named "beach" for "Alice"

    Examples:
      | kind         |
      | product tag  |
      | product type |

  Scenario Outline: A store manager deletes a <kind>
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Alice" deletes the <kind> "summer"
    Then the <kind> deletion of "Alice" succeeds with 204
    And the <kind> "summer" is not found by "Alice"

    Examples:
      | kind         |
      | product tag  |
      | product type |

  Scenario Outline: A store manager lists and searches each <kind> of a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the <kind> "winter" of the store "Corner shop"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Alice" lists each <kind> of the store "Corner shop"
    Then the <kind> search of "Alice" finds "summer" and "winter", in that order
    When "Alice" searches each <kind> of the store "Corner shop" by "WIN"
    Then the <kind> search of "Alice" finds only "winter"

    Examples:
      | kind         |
      | product tag  |
      | product type |

  Scenario: A store manager finds a product tag by a value of two letters
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the product tag "XL" of the store "Corner shop"
    And "Ada" created the product tag "XL fit" of the store "Corner shop"
    When "Alice" searches the product tags of the store "Corner shop" by the exact value "xl"
    Then the product tag search of "Alice" finds only "XL"

  Scenario Outline: A <kind> is not reached through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Ada" deletes the <kind> "summer" through the store "Market stall"
    Then the <kind> deletion of "Ada" is refused with 404 "<code>"

    Examples:
      | kind         | code                   |
      | product tag  | product-tag-not-found  |
      | product type | product-type-not-found |

  Scenario Outline: A manager of another store cannot reach the <kind> of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the <kind> "summer" of the store "Corner shop"
    When "Alice" creates the <kind> "winter" of the store "Corner shop"
    And "Alice" lists each <kind> of the store "Corner shop"
    And "Alice" renames the <kind> "summer" to "beach"
    And "Alice" deletes the <kind> "summer"
    Then the <kind> creation of "Alice" is refused with 403 "forbidden"
    And the <kind> search of "Alice" is refused with 403 "forbidden"
    And the <kind> update of "Alice" is refused with 403 "forbidden"
    And the <kind> deletion of "Alice" is refused with 403 "forbidden"

    Examples:
      | kind         |
      | product tag  |
      | product type |
