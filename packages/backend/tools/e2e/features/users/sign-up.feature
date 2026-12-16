Feature: Sign up with email and password

  A shopper signs up with an email and a password. The account starts
  unverified: the shopper opens the link mailed to them to verify the email,
  and only a verified shopper can sign in.

  Scenario: A shopper signs up, verifies the email, and signs in
    When "Alice" signs up with password "correct horse battery staple"
    Then "Alice" has an unverified member account
    And "Alice" receives an email verification mail

    When "Alice" verifies the email with the link in the mail
    Then the email of "Alice" is verified

    When "Alice" signs in with password "correct horse battery staple"
    Then "Alice" is signed in as a verified member

  Scenario: A shopper cannot sign in before verifying the email
    Given "Alice" signed up with password "correct horse battery staple"
    When "Alice" signs in with password "correct horse battery staple"
    Then the sign-in of "Alice" is refused with 403 "email-not-verified"

  Scenario: An email verification link verifies the email once
    Given "Alice" signed up with password "correct horse battery staple"
    And "Alice" verified the email with the link in the mail
    When "Alice" verifies the email with the link in the mail
    Then the email verification of "Alice" is refused with 422 "invalid-verification-token"

  Scenario: An email belongs to one account
    Given "Alice" has a verified account with password "correct horse battery staple"
    When "Mallory" signs up with the email of "Alice" and password "another long passphrase"
    Then the sign-up of "Mallory" is refused with 409 "email-already-used"
