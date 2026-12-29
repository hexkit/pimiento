# Spec Delta

## ADDED Requirements

### Requirement: Find tax classes by name
The system SHALL accept a part of a name as a filter when it finds tax classes, combined with every other filter, and SHALL answer the tax classes whose name contains it, ignoring case, in the usual order. The text SHALL be trimmed, SHALL match literally, and SHALL have at least 3 characters once trimmed.

#### Scenario: A part of the name matches
- **WHEN** a store has the tax classes Books and Notebooks, and Clothing, and a caller finds the tax classes of that store by the name `OOK`
- **THEN** the answer is Books and Notebooks, in that order

#### Scenario: Another store is left out
- **WHEN** two stores have the tax class Books and a caller finds the tax classes of one store by the name `book`
- **THEN** the answer has only the tax class of that store

#### Scenario: Wildcards match literally
- **WHEN** a store has the tax class Books and a caller finds tax classes by the name `B%s`
- **THEN** the answer is empty

#### Scenario: Text too short
- **WHEN** a caller finds tax classes by the name ` bo `
- **THEN** the caller receives an invalid-query failure
