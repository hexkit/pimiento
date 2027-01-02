Feature: Store countries

  Anyone, with or without an account, reads the countries a store sells in, each
  with the currency of its price region.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the currency "Pound"

  Scenario: A shopper without an account reads the countries of a store
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the price region "Islands" of the store "Corner shop" in "Pound" for the countries "GB" and "IM"
    When "Bob" reads the countries of the store "Corner shop"
    Then the store country read of "Bob" finds 4 countries
    And the store country read of "Bob" finds "ES" in "Euro"
    And the store country read of "Bob" finds "PT" in "Euro"
    And the store country read of "Bob" finds "GB" in "Pound"
    And the store country read of "Bob" finds "IM" in "Pound"

  Scenario: A store without price regions sells in no country
    When "Bob" reads the countries of the store "Corner shop"
    Then the store country read of "Bob" finds 0 countries

  Scenario: The countries of an unknown store are not read
    When "Bob" reads the countries of an unknown store
    Then the store country read of "Bob" is refused with 404 "store-not-found"
