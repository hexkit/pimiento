Feature: Fulfillment sets

  An admin, or a manager of the store, creates and deletes the fulfillment sets
  of a store, adds service zones to a fulfillment set and geo zones to a service
  zone, up to 50 geo zones at a time, and deletes them. A manager never reaches
  the fulfillment sets of a store they do not manage.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a fulfillment set
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the fulfillment set "Home delivery" of the store "Corner shop"
    Then the fulfillment set creation of "Alice" succeeds with 201

  Scenario: A store manager builds and dismantles a fulfillment set
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    And "Alice" added the country "ES" as the geo zone "Spain" to the service zone "Iberia"
    When "Alice" deletes the geo zone "Spain"
    And "Alice" deletes the service zone "Iberia"
    And "Alice" deletes the fulfillment set "Home delivery"
    Then the geo zone deletion of "Alice" succeeds with 204
    And the service zone deletion of "Alice" succeeds with 204
    And the fulfillment set deletion of "Alice" succeeds with 204
    And the fulfillment set "Home delivery" is not found by "Alice"

  Scenario: A store manager adds geo zones of every kind
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds a country, a province, a city and a zip geo zone to the service zone "Iberia"
    Then the geo zone addition of "Alice" succeeds with 201
    And the geo zone addition of "Alice" answers the geo zones in the order they were sent

  Scenario: An admin deletes a fulfillment set with its service zones
    Given "Ada" created the fulfillment set "Home delivery" of the store "Corner shop"
    And "Ada" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Ada" deletes the fulfillment set "Home delivery"
    Then the fulfillment set deletion of "Ada" succeeds with 204
    And the fulfillment set "Home delivery" is not found by "Ada"

  Scenario: A store manager cannot add more than 50 geo zones at a time
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds 51 country geo zones to the service zone "Iberia"
    Then the geo zone addition of "Alice" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot reach a fulfillment set through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop"
    When "Alice" deletes the fulfillment set "Home delivery" through the store "Market stall"
    Then the fulfillment set deletion of "Alice" is refused with 404 "fulfillment-set-not-found"
    And the fulfillment set "Home delivery" is found by "Ada"

  Scenario: A member who manages no store cannot create a fulfillment set
    When "Alice" creates the fulfillment set "Home delivery" of the store "Corner shop"
    Then the fulfillment set creation of "Alice" is refused with 403 "forbidden"

  Scenario: An admin cannot create a fulfillment set of an unknown store
    When "Ada" creates a fulfillment set of an unknown store
    Then the fulfillment set creation of "Ada" is refused with 404 "store-not-found"
