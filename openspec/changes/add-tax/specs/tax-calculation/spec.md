# Spec Delta

## Purpose

Answers the taxes of an order for a caller such as a checkout: every treatment each line can have while something is unknown, and the totals once nothing is.

Only trusted internal processes call it. The caller authenticates the end user, checks that the order belongs to the store, and establishes every fact it sends, such as the kind of the buyer and whether a tax requirement is met. It never forwards those facts from an end user unchecked.

## ADDED Requirements

### Requirement: Order to calculate
The system SHALL calculate the taxes of an order from what the caller sends: the store, the currency and its decimals, a calendar date, the seller address, the buyer, one or more items, and the deliveries with their shipping charges. It SHALL store nothing.

#### Scenario: Goods, a download, and shipping
- **WHEN** a caller sends an order with an item in a delivery, a remote item, and a shipping charge of that delivery
- **THEN** the answer has one line for each item and then one for the shipping charge, each with its identifier

#### Scenario: Same request again
- **WHEN** a caller sends the same order twice and the taxes of the store did not change
- **THEN** both answers are equal

### Requirement: Invalid order
The system SHALL refuse an order with no items, a repeated identifier, an item without a supply or with an unknown delivery, a quantity that is not positive, an amount that is negative or has more decimals than the currency, an attribute of another type than a condition expects, two answers for one tax requirement and line, or amounts whose taxes or totals do not fit a signed integer of 64 bits.

#### Scenario: Unknown delivery
- **WHEN** an item names a delivery that the order does not have
- **THEN** the caller receives an invalid-order failure

#### Scenario: Too many decimals
- **WHEN** the currency has 2 decimals and an item has the amount 10.005
- **THEN** the caller receives an invalid-order failure

#### Scenario: Amounts too large
- **WHEN** an item has an amount of 90,000,000,000,000,000.00 and a tax of 21% applies to it
- **THEN** the caller receives an invalid-order failure

### Requirement: Unknown records
The system SHALL fail a calculation that names a tax class or a tax requirement the store does not have.

#### Scenario: Deleted tax class
- **WHEN** an item names a tax class that was deleted
- **THEN** the caller receives a tax-class-not-found failure, and the general rate is not used instead

### Requirement: Places of a line
The system SHALL take the origin and the destination of a line from its supply. A delivery and its shipping charges use the addresses of the delivery, an on-site item uses its site for both, and a remote item uses the seller address and the buyer address.

#### Scenario: Two deliveries
- **WHEN** an order has a delivery to ES and another to FR, both with a shipping charge
- **THEN** each item and each shipping charge gets the taxes of the country of its own delivery

#### Scenario: Download
- **WHEN** a buyer with an address in FR buys a remote item and a delivered item that goes to ES
- **THEN** the destination of the remote item is FR, and that of the delivered item is ES

### Requirement: Several options while something is unknown
The system SHALL answer one option for each possible treatment of a line when a tax requirement without an answer, or a buyer of an unknown kind, changes its taxes. The options SHALL exclude each other and cover every case. The system SHALL NOT recommend one.

#### Scenario: Unanswered tax requirement
- **WHEN** a vehicle of 20,000 matches a rule of 4% with a tax requirement, and then a rule of 21%, and the caller says nothing about the tax requirement
- **THEN** the line has two options: 800 of tax if it is met, and 4,200 if it is not

#### Scenario: Unknown buyer
- **WHEN** a rule without tax requires a business with a valid VAT number, the general rate is 20%, and neither fact is known
- **THEN** the line has three options: a consumer at 20%, a business with the number and no tax, and a business without it at 20%

#### Scenario: Shipping depends on an item
- **WHEN** a shipping charge follows an item with two options
- **THEN** the shipping charge has two options, and their assumptions name that item

### Requirement: Assumptions
The system SHALL state in each option every assumption that makes it the right one, and SHALL answer with the options the tax requirements they name, with their steps.

#### Scenario: Steps in the answer
- **WHEN** an option assumes that a tax requirement is met
- **THEN** the answer includes that tax requirement with its name and its steps

#### Scenario: Only option
- **WHEN** nothing unknown changes the taxes of a line
- **THEN** the line has one option without assumptions

### Requirement: Ask only for what matters
The system SHALL NOT give options or missing inputs for an unknown fact that cannot change the taxes of the line.

#### Scenario: Consumer
- **WHEN** a rule requires a business and a valid VAT number, and the buyer is a consumer
- **THEN** the line has one option, and the VAT number is not mentioned

#### Scenario: Same result either way
- **WHEN** the kind of the buyer is unknown and the taxes are the same for both kinds, also when another tax rule decides for each kind
- **THEN** the line has one option without assumptions

#### Scenario: Relation to a tax that does not apply
- **WHEN** the base of a tax includes another tax when an attribute has a value, the other tax does not apply to the line, and the attribute is unknown
- **THEN** the line has one option, and the attribute is not mentioned

#### Scenario: Attribute of a replaced tax
- **WHEN** a tax that applies replaces another one, and only the tax rules of the replaced one read an attribute that is unknown
- **THEN** the line has one option, and the attribute is not mentioned

### Requirement: Settle the options
The system SHALL use the answers the caller sends about tax requirements, for the lines it names or for every line, and the kind of the buyer. The option of a settled line SHALL be the one that had those assumptions, except for the rounding by order.

#### Scenario: Tax requirement met
- **WHEN** the caller sends the vehicle again and says that the tax requirement is met for it
- **THEN** the line has one option, with 800 of tax

#### Scenario: Not met for any line
- **WHEN** the caller says that a tax requirement is not met and names no line
- **THEN** no line has an option that depends on it

### Requirement: Missing inputs
The system SHALL answer, instead of options, what is missing from a line when its taxes depend on an address field or an attribute the caller did not send, or on a tax requirement or a kind of buyer for which one of the answers cannot be calculated. The other lines SHALL still be answered.

#### Scenario: Province
- **WHEN** a tax zone excludes some provinces of ES, and the destination has only the country ES
- **THEN** the line has no options, and names the province of the destination as missing

#### Scenario: Attribute of a formula
- **WHEN** a tax is charged by litre and the line has no litres
- **THEN** the line has no options, and names that attribute as missing

#### Scenario: Attribute of an item that shipping follows
- **WHEN** a shipping charge follows an item, and the taxes of the item depend on an attribute the caller did not send
- **THEN** the shipping charge names that attribute and that item as missing

### Requirement: Limit of options
The system SHALL answer at most 32 options for a line. Above that, it SHALL answer a missing input that names a tax requirement to settle.

#### Scenario: Shipping of many undecided items
- **WHEN** a shipping charge follows six items, each with an unanswered tax requirement
- **THEN** each item has two options, and the shipping charge names one of those tax requirements as missing

### Requirement: Applied taxes
The system SHALL answer for each tax of an option its identifier, its name, the tax rule that decided, its effect, the taxable amount, the amount, whether the sent amount contained it, and its rate or the reason why it is untaxed.

#### Scenario: No tax applies
- **WHEN** no tax of the store applies to a line
- **THEN** the line has one option with no taxes, and its net and gross amounts are equal

#### Scenario: Several rates on one line
- **WHEN** a shipping charge is taxed in part at 21% and in part at 4%
- **THEN** the tax appears twice, each time with its own taxable amount, rate, and amount

### Requirement: Amounts that include tax
The system SHALL keep the gross amount of a line equal to the sent amount when that amount includes tax, and take the net amount from it. A tax that is never included SHALL be added on top.

#### Scenario: Excise and value added tax
- **WHEN** a line of 30.70 includes an excise of 5.37 and a tax of 21% over the net amount plus the excise
- **THEN** the net amount is 20.00, and the net amount and the taxes add up to 30.70

#### Scenario: Nothing to pay
- **WHEN** a line of 100 includes tax and no tax applies to it
- **THEN** its net amount is 100

#### Scenario: Fixed taxes above the price
- **WHEN** a line of 3 includes tax and a fixed tax of 5.37 applies to it
- **THEN** its gross amount is 3, and its net amount is -2.37

### Requirement: No exact net amount
The system SHALL use the higher rate, and add a notice to the option, when no net amount gives the sent amount because a rate jumps at a threshold. The other taxes SHALL be calculated on the net amount that the higher rate leaves, so no tax is below zero, and none has the rate of a threshold that this net amount does not reach. Taxes that jump at the same threshold SHALL jump together.

#### Scenario: Impossible price
- **WHEN** a unit is taxed at 5% up to 2,500 and at 18% above, and a line of 2,800 includes tax
- **THEN** the line is taxed at 18%, its gross amount is 2,800, and the option has the notice

#### Scenario: Two taxes with the same threshold
- **WHEN** a sales tax is 0% below 50 and 10% of the whole price from 50, a luxury tax is 10% of the part above 50, and a line of 50.50 includes both
- **THEN** its net amount is 45.91, the sales tax is 4.59, and the luxury tax is 0

#### Scenario: A lower threshold that is not reached
- **WHEN** a sales tax is 10% of the whole price from 50, a city tax is 2% of the whole price from 48, and a line of 52 includes both
- **THEN** its net amount is 47.27, the sales tax is 4.73, and the city tax is 0

### Requirement: Rounding
The system SHALL calculate with exact numbers and round only the results, to the decimals of the order. A tax rounds for each line, or once for each of its rates in the order. In that case the rounded amount SHALL be split among the lines, so that they add up to it.

#### Scenario: Once for the order
- **WHEN** a tax of 8% that rounds down once for the order applies to two lines of 99 in a currency without decimals
- **THEN** the tax of the order is 15, and the two lines add up to 15

#### Scenario: Open order
- **WHEN** a line still has several options
- **THEN** every amount is rounded for its line

### Requirement: Totals
The system SHALL answer the totals of the order only when every line has exactly one option: the net, gross, withheld, and payable amounts, and one subtotal for each tax and each of its rates or reasons.

#### Scenario: Open order
- **WHEN** one line has two options, or a missing input
- **THEN** the answer has no totals

#### Scenario: Settled order
- **WHEN** every line has one option
- **THEN** the totals are the sums of the lines, and the subtotals of the charged taxes and the net amount add up to the gross amount

### Requirement: Currency
The system SHALL fail a calculation when a tax rule it uses has an amount or a threshold in another currency than the order.

#### Scenario: Threshold in dollars
- **WHEN** an order in eur reaches a tax rule with brackets in usd
- **THEN** the caller receives a currency-mismatch failure

#### Scenario: Threshold of a tax rule that does not match
- **WHEN** a tax rule has a threshold in nok, and the order is in eur and goes to a country outside the tax zone, or a tax requirement of the rule is not met
- **THEN** the calculation does not fail because of that threshold

#### Scenario: Threshold of a tax rule that may match
- **WHEN** a tax rule has a threshold in nok, and the order is in eur and has no destination country
- **THEN** the line names the country as missing

#### Scenario: Threshold for one kind of buyer
- **WHEN** a tax rule for businesses has a threshold in nok, the order is in eur, and the kind of the buyer is unknown
- **THEN** the line has no options, and names the kind of the buyer as missing
