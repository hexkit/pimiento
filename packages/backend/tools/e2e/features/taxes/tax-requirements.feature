Feature: Tax requirements

  A manager of the store, or an admin, says what must be proven before some tax
  rules apply, as steps in order. A tax requirement that a tax rule needs cannot
  be deleted.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"

  Scenario: A store manager creates a tax requirement
    When "Alice" creates the tax requirement "Certificate" with the steps "Send it" and "Check it" in the store "Corner shop"
    Then the tax requirement creation of "Alice" succeeds with 201

  Scenario: A store manager changes the order of the steps
    Given "Alice" created the tax requirement "Certificate" with the steps "Send it" and "Check it" in the store "Corner shop"
    When "Alice" changes the steps of the tax requirement "Certificate" to "Check it" and "Send it"
    Then the tax requirement update of "Alice" succeeds with 200
    And the steps of the tax requirement "Certificate" are "Check it" and "Send it", in that order, for "Alice"

  Scenario: A new name does not change the steps
    Given "Alice" created the tax requirement "Certificate" with the steps "Send it" and "Check it" in the store "Corner shop"
    When "Alice" renames the tax requirement "Certificate" to "Signed certificate"
    Then the tax requirement update of "Alice" succeeds with 200
    And the tax requirement "Certificate" is named "Signed certificate" for "Alice"
    And the steps of the tax requirement "Certificate" are "Send it" and "Check it", in that order, for "Alice"

  Scenario: The scope of a tax requirement never changes
    Given "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    When "Alice" changes the scope of the tax requirement "Certificate"
    Then the tax requirement update of "Alice" is refused with 400 "invalid-request"

  Scenario: A store manager deletes a tax requirement
    Given "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    When "Alice" deletes the tax requirement "Certificate"
    Then the tax requirement deletion of "Alice" succeeds with 204
    And the tax requirement "Certificate" is not found by "Alice"

  Scenario: A tax requirement that a tax rule needs cannot be deleted
    Given "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"
    And "Alice" created the tax rule "Reduced" of the tax "Spanish VAT" with the rank 10 and a rate of 4% that needs the tax requirement "Certificate"
    When "Alice" deletes the tax requirement "Certificate"
    Then the tax requirement deletion of "Alice" is refused with 409 "tax-requirement-in-use"
    And the tax requirement "Certificate" is named "Certificate" for "Alice"

  Scenario: A store manager lists every tax requirement by name
    Given "Alice" created the tax requirement "VAT number" of the store "Corner shop"
    And "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    When "Alice" lists every tax requirement of the store "Corner shop"
    Then the tax requirement search of "Alice" succeeds with 200
    And the tax requirement search of "Alice" finds "Certificate" and "VAT number", in that order

  Scenario: A store manager searches every tax requirement by name
    Given "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    And "Alice" created the tax requirement "VAT number" of the store "Corner shop"
    When "Alice" searches every tax requirement of the store "Corner shop" by "VAT"
    Then the tax requirement search of "Alice" succeeds with 200
    And the tax requirement search of "Alice" finds only "VAT number"

  Scenario: A search of a tax requirement needs at least 3 characters of the name
    When "Alice" searches every tax requirement of the store "Corner shop" by "ab"
    Then the tax requirement search of "Alice" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot delete a tax requirement through their own store
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    When "Bob" deletes the tax requirement "Certificate" through the store "Market stall"
    Then the tax requirement deletion of "Bob" is refused with 404 "tax-requirement-not-found"
    And the tax requirement "Certificate" is named "Certificate" for "Alice"

  Scenario: A manager of another store cannot reach a tax requirement
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Ada" created the store "Market stall"
    And "Ada" made "Bob" a manager of the store "Market stall"
    And "Alice" created the tax requirement "Certificate" of the store "Corner shop"
    When "Bob" lists every tax requirement of the store "Corner shop"
    And "Bob" renames the tax requirement "Certificate" to "Mine"
    And "Bob" deletes the tax requirement "Certificate"
    Then the tax requirement search of "Bob" is refused with 403 "forbidden"
    And the tax requirement update of "Bob" is refused with 403 "forbidden"
    And the tax requirement deletion of "Bob" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list any tax requirement
    Given "Carol" has no account
    When "Carol" lists every tax requirement of the store "Corner shop"
    Then the tax requirement search of "Carol" is refused with 401 "authentication-required"
