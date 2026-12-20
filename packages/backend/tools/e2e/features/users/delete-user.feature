Feature: Delete a user

  Only an admin deletes another account. A shopper, signed in or not, never
  deletes an account, and the account they tried to delete keeps working.

  Scenario: A member cannot delete another account
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    When "Alice" deletes the account of "Bob"
    Then the user deletion of "Alice" is refused with 403 "forbidden"
    When "Bob" reads the account
    Then the account of "Bob" is returned

  Scenario: A shopper who is not signed in cannot delete an account
    Given "Bob" has no account
    When "Bob" deletes an account
    Then the user deletion of "Bob" is refused with 401 "authentication-required"
