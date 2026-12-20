Feature: Delete a user

  Only an admin deletes another account, and never their own. A deleted
  account no longer authenticates. A shopper, signed in or not, never deletes
  an account, and the account they tried to delete keeps working.

  Scenario: An admin deletes a member account
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"
    When "Ada" deletes the account of "Bob"
    Then the user deletion of "Ada" succeeds with 204
    And the access token of "Bob" no longer authenticates

  Scenario: An admin cannot delete an unknown account
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    When "Ada" deletes an unknown account
    Then the user deletion of "Ada" is refused with 404 "user-not-found"

  Scenario: An admin cannot delete their own account
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    When "Ada" deletes the account of "Ada"
    Then the user deletion of "Ada" is refused with 409 "cannot-delete-current-user"
    When "Ada" reads the account
    Then the admin account of "Ada" is returned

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
    When "Bob" deletes an unknown account
    Then the user deletion of "Bob" is refused with 401 "authentication-required"
