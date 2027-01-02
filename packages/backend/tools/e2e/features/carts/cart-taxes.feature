Feature: Cart taxes

  A cart with items, an address, and a way to send them has the taxes that its
  store has defined for there, and a total that is what the user pays. The price
  region of the cart says whether its prices already include the taxes.

  Background:
    Given "Ada" is a verified admin with password "correct horse battery staple"
    And "Ada" signed in as an admin with password "correct horse battery staple"
    And "Ada" created the store "Corner shop"
    And "Ada" created the currency "Euro"
    And "Ada" created the shipping profile "Parcels" of the store "Corner shop"
    And "Ada" created the stock location "Warehouse" of the store "Corner shop"
    And "Ada" created the fulfillment set "Home delivery" of the store "Corner shop" from the stock location "Warehouse"
    And "Ada" added the service zone "Spain" to the fulfillment set "Home delivery"
    And "Ada" added the country "ES" as the geo zone "Spain" to the service zone "Spain"
    And "Ada" created the shipping option "Courier" of the shipping profile "Parcels" to the service zone "Spain" for 495 cents of "Euro"
    And "Ada" sells the product "Plain shirt" of the store "Corner shop" with the shipping profile "Parcels" for 1050 cents of "Euro"
    And "Bob" has a verified account with password "correct horse battery staple"
    And "Bob" signed in with password "correct horse battery staple"

  Scenario: The prices include the taxes
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax rule "General" of the tax "IVA" with the rank 10 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the tax "IVA" of 21%, which is 450 cents of "Euro" in its prices
    And the cart of "Bob" costs 2595 cents of "Euro"
    And the cart of "Bob" is open and has no issues

  Scenario: The taxes are added to the prices
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT", with prices without taxes
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax rule "General" of the tax "IVA" with the rank 10 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the tax "IVA" of 21%, which is 545 cents of "Euro" on top of its prices
    And the cart of "Bob" costs 3140 cents of "Euro"

  Scenario: Two products have their own rates
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax class "Books" of the store "Corner shop"
    And "Ada" created the product category "Novels" of the store "Corner shop" with the tax class "Books"
    And "Ada" sells the product "Long novel" of the store "Corner shop" with the shipping profile "Parcels" for 1000 cents of "Euro"
    And "Ada" added the product "Long novel" to the category "Novels"
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax rule "Reduced" of the tax "IVA" with the rank 10 and a rate of 4% for the tax class "Books"
    And "Ada" created the tax rule "General" of the tax "IVA" with the rank 20 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" added 1 of "Long novel" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has the tax "IVA" twice: 450 cents of "Euro" at 21%, and 38 cents at 4%
    And the cart of "Bob" costs 3595 cents of "Euro"

  Scenario: A reduced rate that needs a proof is not given
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax requirement "Reduced mobility" of the store "Corner shop"
    And "Ada" created the tax rule "Reduced" of the tax "IVA" with the rank 10 and a rate of 4% that needs the tax requirement "Reduced mobility"
    And "Ada" created the tax rule "General" of the tax "IVA" with the rank 20 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the tax "IVA" of 21%, which is 450 cents of "Euro" in its prices

  Scenario: A store without taxes still sells
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has no taxes
    And the cart of "Bob" costs 2595 cents of "Euro"

  Scenario: A region with taxes of its own does not have those of its country
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax zone "Spain" of the country "ES" without the province "CN" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax rule "General" of the tax "IVA" with the rank 10 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the tax "IVA" of 21%, which is 450 cents of "Euro" in its prices
    When "Bob" sets the shipping address of the cart of "Bob" in the country "ES" and the province "TF"
    Then the cart of "Bob" has no taxes

  Scenario: An address lacks the postal code that decides the taxes
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax zone "Madrid" of the postal codes of the country "ES" that start with "28" in the store "Corner shop"
    And "Ada" created the tax "City tax" in the tax zone "Madrid"
    And "Ada" created the tax rule "General" of the tax "City tax" with the rank 10 and a rate of 21%
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M", without a postal code
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the issue "address-incomplete", and neither taxes nor a total
    When "Bob" sets the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    Then the cart of "Bob" has only the tax "City tax" of 21%, which is 450 cents of "Euro" in its prices
    And the cart of "Bob" is open and has no issues

  Scenario: A store whose taxes cannot be calculated does not sell yet
    Given "Ada" created the price region "Iberia" of the store "Corner shop" in "Euro" for the countries "ES" and "PT"
    And "Ada" created the tax zone "Spain" of the country "ES" in the store "Corner shop"
    And "Ada" created the tax "IVA" in the tax zone "Spain"
    And "Ada" created the tax rule "Established" of the tax "IVA" with the rank 10 and a rate of 21% for sellers in the tax zone "Spain"
    And "Bob" created a cart in the store "Corner shop" in the country "ES"
    And "Bob" added 2 of "Plain shirt" to the cart of "Bob"
    And "Bob" set the shipping address of the cart of "Bob" in the country "ES" and the province "M"
    When "Bob" chooses the shipping option "Courier" for the cart of "Bob"
    Then the cart of "Bob" has only the issue "taxes-unknown", and neither taxes nor a total
