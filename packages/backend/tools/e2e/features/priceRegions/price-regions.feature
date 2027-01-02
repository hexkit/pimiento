Feature: Price regions

  An admin, or a manager of the store, creates, changes, deletes and lists the
  price regions of a store. Each one gives a group of countries the currency
  they are priced in, and says whether their prices include taxes. A country is
  in at most one price region of a store.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a price region
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    Then the price region creation of "Alice" succeeds with 201

  Scenario: A price region keeps the name, the currency and the countries it was created with
    Given "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    Then the price region "Eurozone" is named "Eurozone" for "Ada"
    And the price region "Eurozone" is in "Euro" for "Ada"
    And the price region "Eurozone" has only the countries "ES" and "FR" for "Ada"
    And the prices of the price region "Eurozone" include taxes for "Ada"

  Scenario: A price region says whether its prices include taxes
    When "Ada" creates the price region "Eurozone" of the store "Corner shop" in "Euro" without saying whether its prices include taxes
    Then the price region creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A store manager corrects whether the prices of a price region include taxes
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" says that the prices of the price region "Eurozone" do not include taxes
    Then the price region update of "Alice" succeeds with 200
    And the prices of the price region "Eurozone" do not include taxes for "Alice"
    And the price region "Eurozone" is named "Eurozone" for "Alice"
    And the price region "Eurozone" is in "Euro" for "Alice"
    And the price region "Eurozone" has only the countries "ES" and "FR" for "Alice"

  Scenario: A price region needs a currency that exists
    When "Ada" creates the price region "Eurozone" of the store "Corner shop" in an unknown currency
    Then the price region creation of "Ada" is refused with 404 "currency-not-found"

  Scenario: A price region needs a store that exists
    When "Ada" creates the price region "Eurozone" of an unknown store in "Euro"
    Then the price region creation of "Ada" is refused with 404 "store-not-found"

  Scenario: A price region needs a country
    When "Ada" creates the price region "Eurozone" of the store "Corner shop" in "Euro" without countries
    Then the price region creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A price region needs a name
    When "Ada" creates the price region "" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    Then the price region creation of "Ada" is refused with 400 "invalid-request"

  Scenario: A store manager renames a price region
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" renames the price region "Eurozone" to "Euro area"
    Then the price region update of "Alice" succeeds with 200
    And the price region "Eurozone" is named "Euro area" for "Alice"
    And the price region "Eurozone" is in "Euro" for "Alice"
    And the price region "Eurozone" has only the countries "ES" and "FR" for "Alice"

  Scenario: A store manager changes the currency of a price region
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the currency "Dollar"
    And "Alice" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" moves the price region "Eurozone" to the currency "Dollar"
    Then the price region update of "Alice" succeeds with 200
    And the price region "Eurozone" is in "Dollar" for "Alice"
    And the price region "Eurozone" has only the countries "ES" and "FR" for "Alice"

  Scenario: A store manager changes the countries of a price region
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" sets the countries of the price region "Eurozone" to "DE" and "ES"
    Then the price region update of "Alice" succeeds with 200
    And the price region "Eurozone" has only the countries "DE" and "ES" for "Alice"
    And the price region "Eurozone" is in "Euro" for "Alice"

  Scenario: A country cannot be in two price regions of a store
    Given "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" creates the price region "Alps" of the store "Corner shop" in "Euro" for the countries "FR" and "IT"
    Then the price region creation of "Ada" is refused with 409 "price-region-country-already-used"

  Scenario: A price region cannot take a country of another one
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the price region "Alps" of the store "Corner shop" in "Euro" for the countries "AT" and "IT"
    When "Ada" sets the countries of the price region "Alps" to "CH" and "ES"
    Then the price region update of "Ada" is refused with 409 "price-region-country-already-used"
    And the price region "Alps" has only the countries "AT" and "IT" for "Ada"

  Scenario: Two stores have price regions with the same countries
    Given "Ada" created the store "Market stall"
    And "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" creates the price region "Eurozone" of the store "Market stall" in "Euro" for the countries "ES" and "FR"
    Then the price region creation of "Ada" succeeds with 201

  Scenario: Deleting a price region frees its countries
    Given "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" deletes the price region "Eurozone"
    And "Ada" creates the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    Then the price region deletion of "Ada" succeeds with 204
    And the price region creation of "Ada" succeeds with 201

  Scenario: A store manager deletes a price region
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" deletes the price region "Eurozone"
    Then the price region deletion of "Alice" succeeds with 204
    And the price region "Eurozone" is not found by "Alice"

  Scenario: A currency stays while a price region uses it
    Given "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" deletes the currency "Euro"
    Then the currency deletion of "Ada" is refused with 409 "currency-in-use"

  Scenario: Deleting a store deletes its price regions
    Given "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" deletes the store "Corner shop"
    Then the store deletion of "Ada" succeeds with 204
    And the currency "Euro" is soon free for "Ada" to delete

  Scenario: A store manager lists the price regions of a store
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Ada" created the store "Market stall"
    And "Alice" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Alice" created the price region "Alps" of the store "Corner shop" in "Euro" for the countries "AT" and "IT"
    And "Ada" created the price region "Baltics" of the store "Market stall" in "Euro" for the countries "EE" and "LT"
    When "Alice" lists the price regions of the store "Corner shop"
    Then the price region search of "Alice" succeeds with 200
    And the price region search of "Alice" finds "Alps" and "Iberia", in that order

  Scenario: A price region is not reached through another store
    Given "Ada" created the store "Market stall"
    And "Ada" created the currency "Dollar"
    And "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Ada" moves the price region "Eurozone" to the currency "Dollar" through the store "Market stall"
    And "Ada" deletes the price region "Eurozone" through the store "Market stall"
    Then the price region update of "Ada" is refused with 404 "price-region-not-found"
    And the price region deletion of "Ada" is refused with 404 "price-region-not-found"
    And the price region "Eurozone" is in "Euro" for "Ada"

  Scenario: A manager of another store cannot reach the price regions of a store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the price region "Eurozone" of the store "Corner shop" in "Euro" for the countries "ES" and "FR"
    When "Alice" creates the price region "Alps" of the store "Corner shop" in "Euro" for the countries "DE" and "IT"
    And "Alice" lists the price regions of the store "Corner shop"
    And "Alice" sets the countries of the price region "Eurozone" to "DE" and "IT"
    And "Alice" deletes the price region "Eurozone"
    Then the price region creation of "Alice" is refused with 403 "forbidden"
    And the price region search of "Alice" is refused with 403 "forbidden"
    And the price region update of "Alice" is refused with 403 "forbidden"
    And the price region deletion of "Alice" is refused with 403 "forbidden"

  Scenario: A shopper who is not signed in cannot list price regions
    Given "Bob" has no account
    When "Bob" lists the price regions of the store "Corner shop"
    Then the price region search of "Bob" is refused with 401 "authentication-required"
