Feature: Tax zones

  A manager of the store, or an admin, says where a tax applies with a tax zone:
  the areas it includes and the ones it excludes. A tax zone that a tax or a tax
  rule uses cannot be deleted.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"

  Scenario: A store manager creates a tax zone without one of its provinces
    When "Alice" creates the tax zone "Mainland" of the country "ES" without the province "TF" in the store "Corner shop"
    Then the tax zone creation of "Alice" succeeds with 201
    And the created tax zone of "Alice" is the country "ES" without the province "TF"

  Scenario: An admin creates a tax zone
    When "Ada" creates the tax zone "France" of the country "FR" in the store "Corner shop"
    Then the tax zone creation of "Ada" succeeds with 201

  Scenario: A tax zone includes at least one area
    When "Alice" creates the tax zone "Nowhere" that only excludes the province "TF" of the country "ES" in the store "Corner shop"
    Then the tax zone creation of "Alice" is refused with 400 "invalid-request"

  Scenario: A tax zone needs a country that exists
    When "Alice" creates the tax zone "Nowhere" of the country "ZZ" in the store "Corner shop"
    Then the tax zone creation of "Alice" is refused with 400 "invalid-request"

  Scenario: A new name does not change the areas
    Given "Alice" created the tax zone "Mainland" of the country "ES" without the province "TF" in the store "Corner shop"
    When "Alice" renames the tax zone "Mainland" to "Peninsula"
    Then the tax zone update of "Alice" succeeds with 200
    And the tax zone "Mainland" is named "Peninsula" for "Alice"
    And the tax zone "Mainland" is the country "ES" without the province "TF" for "Alice"

  Scenario: A store manager deletes a tax zone
    Given "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    When "Alice" deletes the tax zone "Spain"
    Then the tax zone deletion of "Alice" succeeds with 204
    And the tax zone "Spain" is not found by "Alice"

  Scenario: A tax zone that a tax uses cannot be deleted
    Given "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    When "Alice" deletes the tax zone "Spain"
    Then the tax zone deletion of "Alice" is refused with 409 "tax-zone-in-use"
    And the tax zone "Spain" is named "Spain" for "Alice"

  Scenario: A store manager lists every tax zone by name
    Given "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Alice" created the tax zone "France" of the country "FR" in the store "Corner shop"
    When "Alice" lists every tax zone of the store "Corner shop"
    Then the tax zone search of "Alice" succeeds with 200
    And the tax zone search of "Alice" finds "France" and "Spain", in that order

  Scenario: A store manager searches every tax zone by name
    Given "Alice" created the tax zone "France" of the country "FR" in the store "Corner shop"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    When "Alice" searches every tax zone of the store "Corner shop" by "RAN"
    Then the tax zone search of "Alice" succeeds with 200
    And the tax zone search of "Alice" finds only "France"

  Scenario: A search of a tax zone needs at least 3 characters of the name
    When "Alice" searches every tax zone of the store "Corner shop" by "ab"
    Then the tax zone search of "Alice" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot delete a tax zone through their own store
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    When "Bob" deletes the tax zone "Spain" through the store "Market stall"
    Then the tax zone deletion of "Bob" is refused with 404 "tax-zone-not-found"
    And the tax zone "Spain" is named "Spain" for "Alice"

  Scenario: A manager of another store cannot reach a tax zone
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    When "Bob" lists every tax zone of the store "Corner shop"
    And "Bob" renames the tax zone "Spain" to "Mine"
    And "Bob" deletes the tax zone "Spain"
    Then the tax zone search of "Bob" is refused with 403 "forbidden"
    And the tax zone update of "Bob" is refused with 403 "forbidden"
    And the tax zone deletion of "Bob" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list any tax zone
    Given "Carol" has no account
    When "Carol" lists every tax zone of the store "Corner shop"
    Then the tax zone search of "Carol" is refused with 401 "authentication-required"
