Feature: List stores

  An admin lists every store, one page at a time, ordered by name, and searches
  them by part of their name, ignoring case. A store manager lists and searches
  only the stores they manage. A shopper who manages no store, signed in or not,
  never lists them.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"

  Scenario: An admin lists the stores
    Given "Ada" created the store "Corner shop"
    When "Ada" lists the stores
    Then the store list of "Ada" succeeds with 200
    And the store "Corner shop" is listed to "Ada"

  Scenario: An admin searches the stores by part of a name in another letter case
    Given "Ada" created the store "Corner shop"
    When "Ada" searches the stores by part of the name of "Corner shop" in upper case
    Then the store search of "Ada" succeeds with 200
    And the store search of "Ada" finds only "Corner shop"

  Scenario: A store manager lists only the stores they manage
    Given "Ada" created the store "Corner shop"
    And "Ada" created the store "Market stall"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" lists the stores
    Then the store list of "Alice" succeeds with 200
    And the store list of "Alice" finds only "Corner shop"

  Scenario: A store manager does not find a store they do not manage
    Given "Ada" created the store "Corner shop"
    And "Ada" created the store "Market stall"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" searches the stores by part of the name of "Market stall" in upper case
    Then the store search of "Alice" succeeds with 200
    And the store search of "Alice" finds nothing

  Scenario: A member who manages no store cannot list stores
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" lists the stores
    Then the store list of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list stores
    Given "Bob" has no account
    When "Bob" lists the stores
    Then the store list of "Bob" is refused with 401 "authentication-required"
