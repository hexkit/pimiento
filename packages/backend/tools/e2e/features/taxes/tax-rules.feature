Feature: Tax rules

  A manager of the store, or an admin, says how much a tax is with its tax
  rules. They are read by rank, the first one that matches decides, and a tax
  has each rank only once.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Alice" created the tax "Spanish VAT" in the tax zone "Spain"

  Scenario: A store manager creates a tax rule for a tax class
    Given "Alice" created the tax class "Books" of the store "Corner shop"
    When "Alice" creates the tax rule "Reduced" of the tax "Spanish VAT" with the rank 10 and a rate of 4% for the tax class "Books"
    Then the tax rule creation of "Alice" succeeds with 201
    And the created tax rule of "Alice" has the rank 10 and a rate of 4% for the tax class "Books"

  Scenario: A tax rule is read back as it was written
    Given "Alice" created the tax rule "Rare" of the tax "Spanish VAT" with every kind of condition, some about the tax zone "Spain"
    Then the only tax rule of the tax "Spanish VAT" is "Rare" with every kind of condition, some about the tax zone "Spain", for "Alice"

  Scenario: Tax rules are listed by rank
    Given "Alice" created the tax rule "Last" of the tax "Spanish VAT" with the rank 30 and a rate of 21%
    And "Alice" created the tax rule "First" of the tax "Spanish VAT" with the rank 10 and a rate of 4%
    And "Alice" created the tax rule "Second" of the tax "Spanish VAT" with the rank 20 and a rate of 10%
    When "Alice" lists the tax rules of the tax "Spanish VAT"
    Then the tax rule search of "Alice" succeeds with 200
    And the tax rule search of "Alice" finds the ranks 10, 20 and 30, in that order

  Scenario: A tax without tax rules has an empty list
    When "Alice" lists the tax rules of the tax "Spanish VAT"
    Then the tax rule search of "Alice" succeeds with 200
    And the tax "Spanish VAT" has 0 tax rules for "Alice"

  Scenario: The tax rules of an unknown tax are not found
    When "Alice" lists the tax rules of an unknown tax of the store "Corner shop"
    Then the tax rule search of "Alice" is refused with 404 "tax-not-found"

  Scenario: A tax has each rank only once
    Given "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    When "Alice" creates the tax rule "Reduced" of the tax "Spanish VAT" with the rank 10 and a rate of 4%
    Then the tax rule creation of "Alice" is refused with 409 "tax-rule-rank-already-used"
    And the tax "Spanish VAT" has 1 tax rules for "Alice"

  Scenario: A tax rule cannot take the rank of another one
    Given "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    And "Alice" created the tax rule "Reduced" of the tax "Spanish VAT" with the rank 20 and a rate of 4%
    When "Alice" changes the rank of the tax rule "Reduced" to 10
    Then the tax rule update of "Alice" is refused with 409 "tax-rule-rank-already-used"

  Scenario: A store manager changes the rank of a tax rule
    Given "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    When "Alice" changes the rank of the tax rule "General" to 40
    Then the tax rule update of "Alice" succeeds with 200

  Scenario: A tax rule is not found through another tax
    Given "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    And "Alice" created the tax "Alcohol excise" in the tax zone "Spain"
    When "Alice" changes the rank of the tax rule "General" to 40 through the tax "Alcohol excise"
    Then the tax rule update of "Alice" is refused with 404 "tax-rule-not-found"

  Scenario: A tax rule needs a tax class of its own store
    Given "Ada" created the store "Market stall"
    And "Ada" created the tax class "Food" of the store "Market stall"
    When "Alice" creates the tax rule "Reduced" of the tax "Spanish VAT" with the rank 10 and a rate of 4% for the tax class "Food"
    Then the tax rule creation of "Alice" is refused with 404 "tax-class-not-found"
    And the tax "Spanish VAT" has 0 tax rules for "Alice"

  Scenario: A tax for the whole order cannot be a percentage
    Given "Alice" created the tax "Delivery fee" for the whole order in the tax zone "Spain"
    When "Alice" creates the tax rule "General" of the tax "Delivery fee" with the rank 10 and a rate of 21%
    Then the tax rule creation of "Alice" is refused with 400 "invalid-request"

  Scenario: A store manager deletes a tax rule
    Given "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    When "Alice" deletes the tax rule "General"
    Then the tax rule deletion of "Alice" succeeds with 204
    And the tax "Spanish VAT" has 0 tax rules for "Alice"

  Scenario: A member who does not manage the store cannot reach its tax rules
    Given "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    And "Alice" created the tax rule "General" of the tax "Spanish VAT" with the rank 10 and a rate of 21%
    When "Bob" creates the tax rule "Mine" of the tax "Spanish VAT" with the rank 20 and a rate of 1%
    And "Bob" lists the tax rules of the tax "Spanish VAT"
    And "Bob" changes the rank of the tax rule "General" to 40
    And "Bob" deletes the tax rule "General"
    Then the tax rule creation of "Bob" is refused with 403 "forbidden"
    And the tax rule search of "Bob" is refused with 403 "forbidden"
    And the tax rule update of "Bob" is refused with 403 "forbidden"
    And the tax rule deletion of "Bob" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list tax rules
    Given "Carol" has no account
    When "Carol" lists the tax rules of the tax "Spanish VAT"
    Then the tax rule search of "Carol" is refused with 401 "authentication-required"
