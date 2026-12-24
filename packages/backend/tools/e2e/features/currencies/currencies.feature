Feature: Currencies

  Only an admin creates, renames and deletes the currencies that prices can
  use, each known by a code that never changes. A manager of any store lists
  them to price what the store offers. Any other shopper, signed in or not,
  never reads or changes them.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"

  Scenario: An admin creates a currency
    When "Ada" creates the currency "Dollar"
    Then the currency creation of "Ada" succeeds with 201

  Scenario: Two currencies cannot share a code
    Given "Ada" created the currency "Dollar"
    When "Ada" creates the currency "Peso" with the code of "Dollar"
    Then the currency creation of "Ada" is refused with 409 "currency-code-already-used"
    And the currency "Dollar" is named "Dollar" for "Ada"

  Scenario: An admin lists the currencies
    Given "Ada" created the currency "Dollar"
    And "Ada" created the currency "Euro"
    When "Ada" lists the currencies
    Then the currency list of "Ada" succeeds with 200
    And the currency list of "Ada" includes "Dollar" and "Euro"

  Scenario: An admin renames a currency
    Given "Ada" created the currency "Dollar"
    When "Ada" renames the currency "Dollar" to "US Dollar"
    Then the currency renaming of "Ada" succeeds with 200
    And the currency "Dollar" is named "US Dollar" for "Ada"

  Scenario: An admin deletes a currency
    Given "Ada" created the currency "Dollar"
    When "Ada" deletes the currency "Dollar"
    Then the currency deletion of "Ada" succeeds with 204
    And the currency "Dollar" is not found by "Ada"

  Scenario: A deleted currency cannot be renamed or deleted again
    Given "Ada" created the currency "Dollar"
    When "Ada" deletes the currency "Dollar"
    And "Ada" renames the currency "Dollar" to "US Dollar"
    And "Ada" deletes the currency "Dollar"
    Then the currency renaming of "Ada" is refused with 404 "currency-not-found"
    And the currency deletion of "Ada" is refused with 404 "currency-not-found"

  Scenario: A store manager lists the currencies but cannot change them
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the currency "Dollar"
    And "Ada" created the currency "Euro"
    When "Alice" lists the currencies
    And "Alice" creates the currency "Peso"
    And "Alice" renames the currency "Dollar" to "Peso"
    And "Alice" deletes the currency "Dollar"
    Then the currency list of "Alice" succeeds with 200
    And the currency list of "Alice" includes "Dollar" and "Euro"
    And the currency creation of "Alice" is refused with 403 "forbidden"
    And the currency renaming of "Alice" is refused with 403 "forbidden"
    And the currency deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who no longer manages a store cannot list currencies
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    When "Ada" removes "Alice" from the managers of the store "Corner shop"
    And "Alice" lists the currencies
    Then the currency list of "Alice" is refused with 403 "forbidden"

  Scenario: A member cannot manage currencies
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" created the currency "Dollar"
    When "Alice" creates the currency "Euro"
    And "Alice" lists the currencies
    And "Alice" renames the currency "Dollar" to "Peso"
    And "Alice" deletes the currency "Dollar"
    Then the currency creation of "Alice" is refused with 403 "forbidden"
    And the currency list of "Alice" is refused with 403 "forbidden"
    And the currency renaming of "Alice" is refused with 403 "forbidden"
    And the currency deletion of "Alice" is refused with 403 "forbidden"
    And the currency "Dollar" is named "Dollar" for "Ada"

  Scenario: A shopper who is not signed in cannot list currencies
    Given "Bob" has no account
    When "Bob" lists the currencies
    Then the currency list of "Bob" is refused with 401 "authentication-required"
