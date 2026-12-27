# Spec Delta

## Purpose

Defines the taxes a store charges, withholds, or reports, where each applies, how it is rounded, and how the taxes of a store combine with each other.

## ADDED Requirements

### Requirement: Define a tax
The system SHALL store a tax of a store with a name of 1 to 128 characters, a tax zone, the place that must be in that zone, a scope, an effect, a rounding, whether it is never included in an amount, and its relations.

#### Scenario: Create a tax
- **WHEN** a caller creates the tax IVA for a tax zone of the store, tested against the destination, charged for each line, and rounded half up for each line
- **THEN** the system stores the tax and answers it with those values

#### Scenario: Unspecified value
- **WHEN** a caller creates a tax without a place, a scope, an effect, or a rounding
- **THEN** the caller receives an invalid-tax failure

#### Scenario: Tax zone of another store
- **WHEN** a caller creates a tax with a tax zone of another store
- **THEN** the caller receives a tax-zone-not-found failure

### Requirement: Place of a tax
The system SHALL test the tax zone of a tax against one of four places: the origin of the line, its destination, the buyer, or the seller.

#### Scenario: Taxed at the destination
- **WHEN** a tax is tested against the destination, and an item goes from ES to FR
- **THEN** the tax applies only if its tax zone contains the address in FR

### Requirement: Effect of a tax
The system SHALL give each tax one effect. A charged tax is added to the net amount. A withheld tax is subtracted from what the buyer pays the store. A reported tax changes no amount.

#### Scenario: Withheld tax
- **WHEN** a line of 1,000 has a charged tax of 21% and a withheld tax of 15%
- **THEN** its gross amount is 1,210, its withheld amount is 150, and the buyer pays 1,060

#### Scenario: Reported tax
- **WHEN** a line of 100 has only a reported tax of 18%
- **THEN** its taxes show 18, and its gross amount is 100

### Requirement: Fee for an order
The system SHALL support a tax with the scope of the whole order. It has no relations, is never included in an amount, and is charged at most once for each order.

#### Scenario: One fee for two items
- **WHEN** an order fee of 0.31 matches both items of an order
- **THEN** the order has the fee once

#### Scenario: Relation to an order fee
- **WHEN** a caller creates an order fee with a relation, or a relation to an order fee
- **THEN** the caller receives an invalid-tax failure

### Requirement: Relations between taxes
The system SHALL combine a tax with another tax of the store when both apply to a line: its base includes the other tax, its base is only the other tax, it is reduced by the other tax without going below zero, or it replaces the other tax.

#### Scenario: Base includes
- **WHEN** an excise of 5.37 applies to a line of 20, and the base of a tax of 21% includes the excise
- **THEN** that tax is 21% of 25.37, which is 5.33

#### Scenario: Base is
- **WHEN** the base of a tax of 30% is a tax that amounts to 21
- **THEN** that tax is 6.30

#### Scenario: Credits
- **WHEN** a tax of 30 credits a tax of 40
- **THEN** that tax is 0

#### Scenario: Replaces
- **WHEN** a tax that replaces another one applies to a line
- **THEN** the replaced tax does not apply to that line

#### Scenario: Related tax does not apply
- **WHEN** the base of a tax includes a tax that does not apply to the line
- **THEN** the base is the net amount

#### Scenario: Only base does not apply
- **WHEN** the base of a tax is only another tax, and that one does not apply to the line
- **THEN** the base is zero

### Requirement: Conditional relations
The system SHALL use a relation only when all of its conditions hold for the line.

#### Scenario: Only for consumers
- **WHEN** a tax of 5% enters the base of another tax only when the buyer is a consumer, and the buyer is a business
- **THEN** the base of the other tax does not include it

### Requirement: No cycles
The system SHALL refuse a write after which the relations between the taxes of a store would form a cycle, also when two callers write at the same time.

#### Scenario: Cycle of two taxes
- **WHEN** the base of tax A includes tax B, and a caller updates tax B so that its base includes tax A
- **THEN** the caller receives a relation-cycle failure
- **AND** the relations of tax B do not change

#### Scenario: Concurrent halves of a cycle
- **WHEN** two callers at the same time add a relation from A to B and one from B to A
- **THEN** exactly one of them is stored

### Requirement: Change a tax
The system SHALL change the values of a tax of the store that a caller submits, and replace all of its relations when they are submitted. The scope never changes.

#### Scenario: Rename
- **WHEN** a caller updates only the name of a tax
- **THEN** every other value and every relation remains

### Requirement: Find taxes
The system SHALL answer the taxes that meet every filter, by identifier, by store, and by tax zone, with their relations, ordered by name and then by identifier, whole or by page.

#### Scenario: Taxes of a tax zone
- **WHEN** a caller finds the taxes of a store in one tax zone
- **THEN** the answer has the taxes of that tax zone only

### Requirement: Delete taxes
The system SHALL delete every tax of the store that a caller names with its tax rules and its relations, or none of them, and SHALL refuse to delete one that a remaining tax has a relation to.

#### Scenario: Related tax remains
- **WHEN** the base of tax A includes tax B, and a caller deletes tax B
- **THEN** the caller receives a tax-in-use failure

#### Scenario: Both taxes at once
- **WHEN** a caller deletes tax A and tax B together
- **THEN** the system deletes both with their tax rules

### Requirement: Taxes go away with their store
The system SHALL delete the tax classes, tax zones, taxes, tax rules, and tax requirements of a store after the store is deleted, and SHALL store none for it afterwards.

#### Scenario: Store deleted
- **WHEN** a store with taxes is deleted
- **THEN** none of its tax records remain

#### Scenario: Write after the deletion
- **WHEN** a caller creates a tax class for a store whose deletion was already applied
- **THEN** the caller receives a store-not-found failure
