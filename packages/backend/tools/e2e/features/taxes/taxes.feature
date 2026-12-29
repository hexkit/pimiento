Feature: Taxes

  A manager of the store, or an admin, creates the taxes of a store, each in one
  tax zone. A tax may depend on another one through a relation, never on itself.
  Whether it is calculated for each item or for the whole order never changes.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"

  Scenario: A store manager creates a tax
    When "Alice" creates the tax "Spanish VAT" in the tax zone "Spain"
    Then the tax creation of "Alice" succeeds with 201

  Scenario: A tax needs a tax zone of its own store
    Given "Ada" created the store "Market stall"
    When "Ada" creates the tax "Spanish VAT" in the tax zone "Spain" through the store "Market stall"
    Then the tax creation of "Ada" is refused with 404 "tax-zone-not-found"

  Scenario: A store manager renames a tax
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Alice" renames the tax "Spanish VAT" to "VAT"
    Then the tax update of "Alice" succeeds with 200
    And the tax "Spanish VAT" is named "VAT" for "Alice"

  Scenario: The scope of a tax never changes
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Alice" changes the scope of the tax "Spanish VAT"
    Then the tax update of "Alice" is refused with 400 "invalid-request"

  Scenario: Taxes cannot depend on each other
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    And "Alice" made the base of the tax "Spanish VAT" include the tax "Alcohol excise"
    When "Alice" makes the base of the tax "Alcohol excise" include the tax "Spanish VAT"
    Then the tax update of "Alice" is refused with 409 "tax-relation-cycle"
    And the tax "Alcohol excise" has 0 relations for "Alice"

  Scenario: A store manager removes the relations of a tax
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    And "Alice" made the base of the tax "Spanish VAT" include the tax "Alcohol excise"
    When "Alice" removes every relation of the tax "Spanish VAT"
    Then the tax update of "Alice" succeeds with 200
    And the tax "Spanish VAT" has 0 relations for "Alice"

  Scenario: A store manager deletes a tax
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    When "Alice" deletes the tax "Spanish VAT"
    And "Alice" lists the tax rules of the tax "Spanish VAT"
    Then the tax deletion of "Alice" succeeds with 204
    And the tax "Spanish VAT" is not found by "Alice"
    And the tax rule search of "Alice" is refused with 404 "tax-not-found"

  Scenario: A tax that another one depends on cannot be deleted
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    And "Alice" made the base of the tax "Spanish VAT" include the tax "Alcohol excise"
    When "Alice" deletes the tax "Alcohol excise"
    Then the tax deletion of "Alice" is refused with 409 "tax-in-use"
    And the tax "Alcohol excise" is named "Alcohol excise" for "Alice"

  Scenario: A store manager lists every tax by name
    Given "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    When "Alice" lists every tax of the store "Corner shop"
    Then the tax search of "Alice" succeeds with 200
    And the tax search of "Alice" finds "Alcohol excise" and "Spanish VAT", in that order

  Scenario: A store manager searches every tax by name
    Given "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Alice" searches every tax of the store "Corner shop" by "VAT"
    Then the tax search of "Alice" succeeds with 200
    And the tax search of "Alice" finds only "Spanish VAT"

  Scenario: A search of a tax needs at least 3 characters of the name
    When "Alice" searches every tax of the store "Corner shop" by "ab"
    Then the tax search of "Alice" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot delete a tax through their own store
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Bob" deletes the tax "Spanish VAT" through the store "Market stall"
    Then the tax deletion of "Bob" is refused with 404 "tax-not-found"
    And the tax "Spanish VAT" is named "Spanish VAT" for "Alice"

  Scenario: A manager of another store cannot reach a tax
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Bob" lists every tax of the store "Corner shop"
    And "Bob" renames the tax "Spanish VAT" to "Mine"
    And "Bob" deletes the tax "Spanish VAT"
    Then the tax search of "Bob" is refused with 403 "forbidden"
    And the tax update of "Bob" is refused with 403 "forbidden"
    And the tax deletion of "Bob" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list any tax
    Given "Carol" has no account
    When "Carol" lists every tax of the store "Corner shop"
    Then the tax search of "Carol" is refused with 401 "authentication-required"
