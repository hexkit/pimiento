Feature: Search users

  Only an admin searches users, by email or by identifier. A shopper, signed
  in or not, never reads other accounts.

  Scenario: An admin finds users by their identifiers
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    When "Ada" searches users by the identifiers of "Alice" and "Bob"
    Then the user search of "Ada" succeeds with 200
    And the user search of "Ada" finds only "Alice" and "Bob"

  Scenario: A member cannot search users
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" searches users by email "example"
    Then the user search of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot search users
    Given "Bob" has no account
    When "Bob" searches users by email "example"
    Then the user search of "Bob" is refused with 401 "authentication-required"
