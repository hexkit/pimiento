Feature: Store managers

  Only an admin lists, adds, or removes the managers of a store. A shopper,
  signed in or not, never manages store managers, not even to make themselves
  one. A user whose account is deleted stops managing every store.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: An admin makes a member a store manager
    When "Ada" makes "Alice" a manager of the store "Corner shop"
    Then the store manager addition of "Ada" succeeds with 204
    And the managers of the store "Corner shop" listed by "Ada" are only "Alice"

  Scenario: Making a member a store manager twice keeps one manager
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Ada" makes "Alice" a manager of the store "Corner shop"
    Then the store manager addition of "Ada" succeeds with 204
    And the managers of the store "Corner shop" listed by "Ada" are only "Alice"

  Scenario: An admin removes a store manager
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Ada" removes "Alice" from the managers of the store "Corner shop"
    Then the store manager removal of "Ada" succeeds with 204
    And the store "Corner shop" has no managers listed by "Ada"

  Scenario: An admin cannot make an unknown user a store manager
    When "Ada" makes an unknown user a manager of the store "Corner shop"
    Then the store manager addition of "Ada" is refused with 404 "user-not-found"
    And the store "Corner shop" has no managers listed by "Ada"

  Scenario: An admin cannot add a manager to an unknown store
    When "Ada" makes "Alice" a manager of an unknown store
    Then the store manager addition of "Ada" is refused with 404 "store-not-found"

  Scenario: A deleted user stops managing the store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Ada" deletes the account of "Alice"
    Then the user deletion of "Ada" succeeds with 204
    And the store "Corner shop" has no managers listed by "Ada"

  Scenario: A member cannot list store managers
    When "Alice" lists the managers of a store
    Then the store manager list of "Alice" is refused with 403 "forbidden"

  Scenario: A member cannot make themselves a store manager
    When "Alice" makes themselves a manager of a store
    Then the store manager addition of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list store managers
    Given "Bob" has no account
    When "Bob" lists the managers of a store
    Then the store manager list of "Bob" is refused with 401 "authentication-required"
