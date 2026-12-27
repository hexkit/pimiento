# Spec Delta

## Purpose

Describes what must be proven before a tax rule applies, whichever the steps are, so that a caller can explain them and say whether they are complete.

## ADDED Requirements

### Requirement: Describe a tax requirement
The system SHALL store a tax requirement of a store with a name, a scope, and ordered steps. A name has 1 to 128 characters. Each step has a name, optional instructions, and who completes it: the buyer, the store, or an authority.

#### Scenario: Recognition by a tax agency
- **WHEN** a caller creates a tax requirement for each line with the steps request the recognition, by the buyer, issue the resolution, by an authority, and check the resolution, by the store
- **THEN** the system stores it with the three steps in that order

#### Scenario: Invalid tax requirement
- **WHEN** a caller creates a tax requirement without a name or a scope, or with a step without a name or an actor
- **THEN** the caller receives an invalid-tax-requirement failure

### Requirement: Scope
The system SHALL give a tax requirement the scope of a line or of the whole order, and SHALL NOT change it afterwards.

#### Scenario: One answer for each line
- **WHEN** a tax requirement has the scope of a line and an order has two lines that need it
- **THEN** it can be met for one line and not for the other

#### Scenario: One answer for the order
- **WHEN** a tax requirement has the scope of the order
- **THEN** it is met for every line or for none

### Requirement: No record of proof
The system SHALL NOT store whether a tax requirement was met, by whom, or with which documents.

#### Scenario: Answer in a calculation
- **WHEN** a calculation says that a tax requirement is met
- **THEN** a later calculation that says nothing about it treats it as unknown

### Requirement: Manage tax requirements
The system SHALL find the tax requirements that meet every filter, by identifier and by store, ordered by name, and SHALL change the name and replace the steps of one of the store.

#### Scenario: Replace the steps
- **WHEN** a caller updates a tax requirement with a new list of steps
- **THEN** it has those steps only, and its name and scope remain

### Requirement: Delete tax requirements
The system SHALL delete every tax requirement of the store that a caller names, or none of them, and SHALL refuse to delete one that a tax rule names.

#### Scenario: Tax requirement in use
- **WHEN** a caller deletes a tax requirement that a tax rule names
- **THEN** the caller receives a tax-requirement-in-use failure
- **AND** the tax requirement remains
