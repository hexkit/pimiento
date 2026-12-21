Feature: List stores

  Only an admin lists the stores, one page at a time, ordered by name, and
  searches them by part of their name, ignoring case. A shopper, signed in or
  not, never lists them.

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

  Scenario: A member cannot list stores
    Given "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"
    When "Alice" lists the stores
    Then the store list of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list stores
    Given "Bob" has no account
    When "Bob" lists the stores
    Then the store list of "Bob" is refused with 401 "authentication-required"
