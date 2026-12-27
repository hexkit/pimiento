# Spec Delta

## Purpose

Names what a store sells for tax purposes, such as books or shipping, so that tax rules can treat each kind of product differently in each place.

## ADDED Requirements

### Requirement: Create tax classes
The system SHALL store every tax class a caller submits for a store, each with a new identifier and its name, or none of them.

#### Scenario: Create two tax classes
- **WHEN** a caller creates the tax classes Books and Shipping for a store
- **THEN** the system stores both and answers them in the order of the request

#### Scenario: Invalid name
- **WHEN** a caller creates a tax class with a name that is empty, only spaces, or longer than 128 characters
- **THEN** the caller receives an invalid-tax-class failure
- **AND** the system stores no tax class

#### Scenario: Unknown store
- **WHEN** a caller creates a tax class for a store that does not exist
- **THEN** the caller receives a store-not-found failure

### Requirement: Unique name in a store
The system SHALL refuse a tax class whose name another tax class of the same store has.

#### Scenario: Name used in the store
- **WHEN** a store has the tax class Books and a caller creates or renames another one to Books
- **THEN** the caller receives a name-already-used failure
- **AND** the stored tax classes do not change

#### Scenario: Name used in another store
- **WHEN** a store has the tax class Books and a caller creates Books for another store
- **THEN** the system stores it

### Requirement: Find tax classes
The system SHALL answer the tax classes that meet every filter, by identifier and by store, ordered by name and then by identifier, whole or by page.

#### Scenario: Tax classes of a store
- **WHEN** a caller finds the tax classes of a store
- **THEN** the answer has every tax class of that store and of no other

#### Scenario: No match
- **WHEN** no tax class meets the filters
- **THEN** the answer is empty and is not a failure

### Requirement: Delete tax classes
The system SHALL delete every tax class of the store that a caller names, or none of them, and SHALL refuse to delete one that a tax rule names.

#### Scenario: Tax class in use
- **WHEN** a caller deletes two tax classes and a tax rule names one of them
- **THEN** the caller receives a tax-class-in-use failure
- **AND** both tax classes remain

#### Scenario: Tax class of another store
- **WHEN** a caller deletes a tax class through a store that does not own it
- **THEN** the caller receives a tax-class-not-found failure
