Feature: Store managers

  Only an admin lists, adds, or removes the managers of a store. A shopper,
  signed in or not, never manages store managers, not even to make themselves
  one.

  Scenario: A member cannot list store managers
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" lists the managers of a store
    Then the store manager list of "Alice" is refused with 403 "forbidden"

  Scenario: A member cannot make themselves a store manager
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" makes themselves a manager of a store
    Then the store manager addition of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list store managers
    Given "Bob" has no account
    When "Bob" lists the managers of a store
    Then the store manager list of "Bob" is refused with 401 "authentication-required"
