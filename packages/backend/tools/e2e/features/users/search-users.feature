Feature: Search users

  Only an admin searches users. A shopper, signed in or not, never reads
  other accounts.

  Scenario: A member cannot search users
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" searches users by email "example"
    Then the user search of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot search users
    Given "Bob" has no account
    When "Bob" searches users by email "example"
    Then the user search of "Bob" is refused with 401 "authentication-required"
