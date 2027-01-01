Feature: Fulfillment sets

  An admin, or a manager of the store, creates and deletes the fulfillment sets
  of a store, each with the stock location its goods leave from, adds service
  zones to a fulfillment set and geo zones to a service zone, up to 50 geo zones
  at a time, and deletes them. A geo zone names an assigned ISO 3166-1 alpha-2
  country and, below a country, an ISO 3166-2 subdivision of that country. They
  search the fulfillment sets of a store, and the service zones of a fulfillment
  set, by at least 3 characters of the name. A manager never reaches the
  fulfillment sets of a store they do not manage.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the stock location "Corner shop warehouse" of the store "Corner shop"
    And "Alice" has a verified account with password "correct horse battery staple"
    And "Alice" signed in with password "correct horse battery staple"

  Scenario: A store manager creates a fulfillment set
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" creates the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    Then the fulfillment set creation of "Alice" succeeds with 201

  Scenario: A store manager builds and dismantles a fulfillment set
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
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
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds a country, a province, a city and a zip geo zone to the service zone "Iberia"
    Then the geo zone addition of "Alice" succeeds with 201
    And the geo zone addition of "Alice" answers the geo zones in the order they were sent

  Scenario: An admin deletes a fulfillment set with its service zones
    Given "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Ada" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Ada" deletes the fulfillment set "Home delivery"
    Then the fulfillment set deletion of "Ada" succeeds with 204
    And the fulfillment set "Home delivery" is not found by "Ada"

  Scenario: A store manager cannot add more than 50 geo zones at a time
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds 51 country geo zones to the service zone "Iberia"
    Then the geo zone addition of "Alice" is refused with 400 "invalid-request"

  Scenario Outline: A store manager cannot add a geo zone with an unknown code
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds the province "<province>" of the country "<country>" to the service zone "Iberia"
    Then the geo zone addition of "Alice" is refused with 400 "invalid-request"

    Examples:
      | country | province |
      | ZZ      | M        |
      | PT      | M        |
      | ES      | ZZZ      |

  Scenario: A store manager cannot add an unassigned country
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds the country "ZZ" to the service zone "Iberia"
    Then the geo zone addition of "Alice" is refused with 400 "invalid-request"

  Scenario: A store manager adds a province of the country
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    When "Alice" adds the province "11" of the country "PT" to the service zone "Iberia"
    Then the geo zone addition of "Alice" succeeds with 201

  Scenario: A manager of another store cannot reach a fulfillment set through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    When "Alice" deletes the fulfillment set "Home delivery" through the store "Market stall"
    Then the fulfillment set deletion of "Alice" is refused with 404 "fulfillment-set-not-found"
    And the fulfillment set "Home delivery" is found by "Ada"

  Scenario: A member who manages no store cannot create a fulfillment set
    When "Alice" creates the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    Then the fulfillment set creation of "Alice" is refused with 403 "forbidden"

  Scenario: An admin cannot create a fulfillment set of an unknown store
    When "Ada" creates a fulfillment set of an unknown store
    Then the fulfillment set creation of "Ada" is refused with 404 "store-not-found"

  Scenario: A store manager lists the fulfillment sets of the store
    Given "Ada" created the store "Market stall"
    And "Ada" created the stock location "Market stall warehouse" of the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Ada" created the fulfillment set "Same-day delivery" of the store "Market stall" from the stock location "Market stall warehouse"
    When "Alice" lists the fulfillment sets of the store "Corner shop"
    Then the fulfillment set search of "Alice" succeeds with 200
    And the fulfillment set search of "Alice" finds "Home delivery" and "Store pickup", in that order

  Scenario: A store manager reads a fulfillment set by its identifier
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" created the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Corner shop warehouse"
    When "Alice" reads the fulfillment set "Store pickup" by its identifier
    Then the fulfillment set search of "Alice" succeeds with 200
    And the fulfillment set search of "Alice" finds only "Store pickup"

  Scenario: A store manager reads a service zone by its identifier
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    And "Alice" added the service zone "France" to the fulfillment set "Home delivery"
    When "Alice" reads the service zone "Iberia" by its identifier
    Then the service zone search of "Alice" succeeds with 200
    And the service zone search of "Alice" finds only "Iberia"

  Scenario: A store manager lists the geo zones of a service zone, oldest first
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    And "Alice" added the country "PT" as the geo zone "Portugal" to the service zone "Iberia"
    And "Alice" added the country "ES" as the geo zone "Spain" to the service zone "Iberia"
    When "Alice" lists the geo zones of the service zone "Iberia"
    Then the geo zone search of "Alice" succeeds with 200
    And the geo zone search of "Alice" finds "Portugal" and "Spain", in that order

  Scenario: A store manager searches the fulfillment sets of the store by name
    Given "Ada" created the store "Market stall"
    And "Ada" created the stock location "Market stall warehouse" of the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" created the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" created the fulfillment set "Express delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Ada" created the fulfillment set "Same-day delivery" of the store "Market stall" from the stock location "Market stall warehouse"
    When "Alice" searches the fulfillment sets of the store "Corner shop" by "DELIVERY"
    Then the fulfillment set search of "Alice" succeeds with 200
    And the fulfillment set search of "Alice" finds "Express delivery" and "Home delivery", in that order

  Scenario: A store manager searches the service zones of a fulfillment set by name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    And "Alice" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" created the fulfillment set "Store pickup" of the store "Corner shop" from the stock location "Corner shop warehouse"
    And "Alice" added the service zone "Iberian islands" to the fulfillment set "Home delivery"
    And "Alice" added the service zone "France" to the fulfillment set "Home delivery"
    And "Alice" added the service zone "Iberia" to the fulfillment set "Home delivery"
    And "Alice" added the service zone "Iberia pickup" to the fulfillment set "Store pickup"
    When "Alice" searches the service zones of the fulfillment set "Home delivery" by "iber"
    Then the service zone search of "Alice" succeeds with 200
    And the service zone search of "Alice" finds "Iberia" and "Iberian islands", in that order

  Scenario: A search needs at least 3 characters of the name
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" searches the fulfillment sets of the store "Corner shop" by "de"
    Then the fulfillment set search of "Alice" is refused with 400 "invalid-request"

  Scenario: A search needs at least 3 characters of the name once trimmed
    Given "Ada" made "Alice" a manager of the store "Corner shop"
    When "Alice" searches the fulfillment sets of the store "Corner shop" by "   de   "
    Then the fulfillment set search of "Alice" is refused with 400 "invalid-request"

  Scenario: A manager of another store cannot search the service zones of a fulfillment set through their own store
    Given "Ada" created the store "Market stall"
    And "Ada" made "Alice" a manager of the store "Market stall"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Corner shop warehouse"
    When "Alice" searches the service zones of the fulfillment set "Home delivery" through the store "Market stall" by "Iberia"
    Then the service zone search of "Alice" is refused with 404 "fulfillment-set-not-found"

  Scenario: A member who manages no store cannot search fulfillment sets
    When "Alice" searches the fulfillment sets of the store "Corner shop" by "delivery"
    Then the fulfillment set search of "Alice" is refused with 403 "forbidden"
