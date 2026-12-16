Feature: Sign in with email and password

  A verified shopper signs in with the email and the password of the account.
  Sign-in answers with an access token that authenticates later requests
  until the shopper signs out.

  Background:
    Given "Alice" has a verified account with password "correct horse battery staple"

  Scenario: A verified shopper signs in and reads the account
    When "Alice" signs in with password "correct horse battery staple"
    Then "Alice" is signed in as a verified member

    When "Alice" reads the account
    Then the account of "Alice" is returned

  Scenario: A wrong password does not sign in
    When "Alice" signs in with password "not the right passphrase"
    Then the sign-in of "Alice" is refused with 401 "authentication-failed"

  Scenario: An unknown email does not sign in
    Given "Bob" has no account
    When "Bob" signs in with password "correct horse battery staple"
    Then the sign-in of "Bob" is refused with 401 "authentication-failed"

  Scenario: Signing out ends the access token
    Given "Alice" signed in with password "correct horse battery staple"
    When "Alice" signs out
    Then "Alice" is signed out
    And the access token of "Alice" no longer authenticates
