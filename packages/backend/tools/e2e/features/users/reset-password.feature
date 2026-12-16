Feature: Reset the password

  A shopper who forgot the password asks for a reset mail and chooses a new
  password with the link in it. The reset ends every access token issued
  before it, and only the new password signs in.

  Background:
    Given "Alice" has a verified account with password "correct horse battery staple"

  Scenario: A shopper resets the password with the mailed link
    Given "Alice" signed in with password "correct horse battery staple"
    When "Alice" asks for a password reset
    Then the password reset request of "Alice" is accepted
    And "Alice" receives a password reset mail

    When "Alice" resets the password to "a brand new passphrase" with the link in the mail
    Then the password of "Alice" is reset
    And the access token of "Alice" no longer authenticates

    When "Alice" signs in with password "correct horse battery staple"
    Then the sign-in of "Alice" is refused with 401 "authentication-failed"

    When "Alice" signs in with password "a brand new passphrase"
    Then "Alice" is signed in as a verified member

  Scenario: A password reset link resets the password once
    Given "Alice" asked for a password reset
    And "Alice" reset the password to "a brand new passphrase" with the link in the mail
    When "Alice" resets the password to "yet another passphrase" with the link in the mail
    Then the password reset of "Alice" is refused with 422 "invalid-password-reset-token"

  Scenario: A password reset request does not reveal whether the email has an account
    Given "Bob" has no account
    When "Bob" asks for a password reset
    Then the password reset request of "Bob" is accepted
