# Spec Delta

## Purpose

Decides how a tax treats a line of an order: whether it is taxed, with which formula, or untaxed, and for which reason, from an ordered list of dated rules.

## ADDED Requirements

### Requirement: First match decides
The system SHALL read the tax rules of a tax by rank, from the lowest, and treat a line as the first one that matches says. A tax without a matching tax rule SHALL NOT apply to the line.

#### Scenario: Special rate before the general one
- **WHEN** a tax has a rule of 4% for the tax class Books at rank 10 and a rule of 21% for anything at rank 20
- **THEN** a line of the tax class Books is taxed at 4%, and any other line at 21%

#### Scenario: No match
- **WHEN** a tax has only a rule for the tax class Books
- **THEN** the tax does not apply to a line of another tax class

### Requirement: Unique rank
The system SHALL refuse a tax rule with the rank of another tax rule of the same tax.

#### Scenario: Rank used
- **WHEN** a tax has a tax rule at rank 10 and a caller creates another one at rank 10
- **THEN** the caller receives a rank-already-used failure

### Requirement: Validity
The system SHALL match a tax rule only from its first date, included, to its last date, excluded. A date that is not set does not limit it.

#### Scenario: Tax holiday
- **WHEN** a tax rule is valid from 2026-08-07 to 2026-08-10
- **THEN** it can match on 2026-08-09 and cannot on 2026-08-10

#### Scenario: Malformed validity
- **WHEN** a caller submits a date that does not exist, or a last date that is not after the first
- **THEN** the caller receives an invalid-tax-rule failure

### Requirement: Match
The system SHALL match a line with a tax rule when the line has one of its tax classes, all of its conditions hold, and all of its tax requirements are met. A tax rule without one of these is not limited by it.

#### Scenario: Line without a tax class
- **WHEN** a line has no tax class
- **THEN** only tax rules without tax classes can match it

#### Scenario: Tax class of another store
- **WHEN** a caller creates a tax rule with a tax class, a tax requirement, or a tax zone of another store
- **THEN** the caller receives the not-found failure of that record

### Requirement: Conditions
The system SHALL support conditions on the kind of the buyer, how the line is supplied, a place in or outside tax zones, two places in the same or different countries or provinces, the amount of the order, and attributes of the line or the buyer.

#### Scenario: Same province
- **WHEN** a condition requires the origin and the destination in the same province
- **THEN** it holds for a delivery inside a province and not for one between two provinces

#### Scenario: Same province in a country without provinces
- **WHEN** a condition requires the origin and the destination in the same province, and both are in PR, which has no ISO 3166-2 codes
- **THEN** the condition holds

#### Scenario: Only deliveries
- **WHEN** a condition requires a delivery
- **THEN** it holds for goods sent to an address, and not for a download

#### Scenario: Order amount
- **WHEN** a condition requires an order amount below 150
- **THEN** it holds when the sent amounts of the items add up to 149.99, and not when they add up to 150, whatever the shipping costs

#### Scenario: Attribute present
- **WHEN** a condition requires that a line has a purchase cost, and the line has none
- **THEN** the condition does not hold, and nothing is missing

### Requirement: Percentage formula
The system SHALL calculate a percentage as the base multiplied by the rate. The base is the net amount or the related taxes, less an optional line attribute and never below zero, multiplied by an optional factor. The rate can apply to a base that already contains the tax.

#### Scenario: Tax on the margin
- **WHEN** a rate of 21% deducts a purchase cost of 100 from a net amount of 200
- **THEN** the taxable amount is 100 and the tax is 21

#### Scenario: Sold at a loss
- **WHEN** the purchase cost is above the net amount
- **THEN** the taxable amount and the tax are 0

#### Scenario: Rate inside its own base
- **WHEN** a rate of 18% that includes itself applies to 105
- **THEN** the taxable amount is 128.05 and the tax is 23.05

### Requirement: Brackets
The system SHALL support a percentage with brackets over the base of one unit. In whole mode the bracket reached taxes the whole base. In slice mode each bracket taxes only the part of the base inside it.

#### Scenario: Whole mode by unit
- **WHEN** the brackets are 0% from 0 and 4% from 110, in whole mode
- **THEN** two units for 219.98 owe 0, and one unit for 110 owes 4.40

#### Scenario: Slice mode
- **WHEN** the brackets are 0% from 0 and 6.25% from 175, in slice mode
- **THEN** one unit for 200 owes 6.25% of 25, which is 1.56

#### Scenario: Malformed brackets
- **WHEN** the brackets do not start at zero, or do not ascend
- **THEN** the caller receives an invalid-tax-rule failure

### Requirement: Amount per unit
The system SHALL support a fixed amount for each unit of a line, where the units are its quantity or a line attribute.

#### Scenario: Excise per litre
- **WHEN** a formula charges 9.5896 for each litre and the line has 0.56 litres
- **THEN** the tax is 5.37

### Requirement: Fee formula
The system SHALL accept a fee for the whole order only in tax rules of a tax with that scope, and SHALL accept no other formula there. The first tax rule that matches any item of the order decides.

#### Scenario: Fee only for deliveries
- **WHEN** an order fee requires a delivery and the order has only a download
- **THEN** the order has no fee

#### Scenario: Formula of the other scope
- **WHEN** a caller creates a fee in a tax charged for each line, or a percentage in an order fee
- **THEN** the caller receives an invalid-tax-rule failure

### Requirement: Untaxed treatment
The system SHALL support a treatment without tax that says why: zero rated, exempt, reverse charge, intra-community, export, or out of scope, with an optional reason code and text.

#### Scenario: Sale to a business in another country
- **WHEN** a line matches an intra-community treatment with the code VATEX-EU-IC
- **THEN** the tax appears in the answer with amount 0, that category, and that code

### Requirement: Shipping that follows the items
The system SHALL support a treatment that splits a shipping charge over the items of its delivery in proportion to their net amounts, and taxes each part at the rate the tax has on that item, with the same factor on its base. A deduction of the item does not reduce the part. When no item has a net amount above zero, the amounts sent decide. It SHALL match no item, and no charge of a delivery whose items have no amount.

#### Scenario: Mixed goods
- **WHEN** a charge of 6 follows an item of 100 at 21% and an item of 50 at 4%
- **THEN** the charge owes 21% of 4 and 4% of 2

#### Scenario: Goods whose amounts include tax
- **WHEN** a charge of 10 follows an item of 121 at 21% and an item of 100 at 0%, both with the tax included
- **THEN** the charge owes 21% of 5 and 0% of 5

#### Scenario: Goods with a reduced base
- **WHEN** a charge of 10 follows an item of 100 that owes 18% of half its net amount
- **THEN** the charge owes 18% of 5

#### Scenario: Goods without the tax
- **WHEN** a charge follows only items that the tax does not reach in any tax zone, and the tax replaces no other
- **THEN** the charge does not have the tax, and no address is asked for because of it

#### Scenario: Only free items
- **WHEN** every item of the delivery has the amount 0
- **THEN** the next tax rule is tried

### Requirement: Manage tax rules
The system SHALL create, change, find, and delete the tax rules of a store. A create or a delete of several SHALL apply to all of them or to none.

#### Scenario: Replace the treatment
- **WHEN** a caller updates only the treatment of a tax rule
- **THEN** its rank, validity, and match remain

#### Scenario: Tax rules of a tax
- **WHEN** a caller finds the tax rules of a tax
- **THEN** the answer has them ordered by rank

#### Scenario: One is missing
- **WHEN** a caller deletes two tax rules and one is not of the store
- **THEN** the caller receives a tax-rule-not-found failure and both remain
