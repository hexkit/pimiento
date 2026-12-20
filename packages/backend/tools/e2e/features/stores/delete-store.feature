Feature: Delete a store

  An admin deletes any store, and a store manager deletes a store they manage.
  Deleting a store deletes its managers with it. A shopper who does not manage
  the store never deletes it.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: An admin deletes a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Ada" deletes the store "Corner shop"
    Then the store deletion of "Ada" succeeds with 204
    And the store "Corner shop" is not found by "Ada"

  Scenario: A store manager deletes the store they manage
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" deletes the store "Corner shop"
    Then the store deletion of "Alice" succeeds with 204
    And the store "Corner shop" is not found by "Ada"

  Scenario: A store manager cannot delete a store they do not manage
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" deletes the store "Market stall"
    Then the store deletion of "Alice" is refused with 403 "forbidden"
    And the store "Market stall" is found by "Ada"

  Scenario: A member who manages no store cannot delete a store
    When "Alice" deletes the store "Corner shop"
    Then the store deletion of "Alice" is refused with 403 "forbidden"
    And the store "Corner shop" is found by "Ada"

  Scenario: An admin cannot delete an unknown store
    When "Ada" deletes an unknown store
    Then the store deletion of "Ada" is refused with 404 "store-not-found"

  Scenario: A shopper who is not signed in cannot delete a store
    Given "Bob" has no account
    When "Bob" deletes the store "Corner shop"
    Then the store deletion of "Bob" is refused with 401 "authentication-required"
    And the store "Corner shop" is found by "Ada"
