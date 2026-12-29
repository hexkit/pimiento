# Spec Delta

## ADDED Requirements

### Requirement: Find tax zones by name
The system SHALL accept a part of a name as a filter when it finds tax zones, combined with every other filter, and SHALL answer the tax zones whose name contains it, ignoring case, in the usual order. The text SHALL be trimmed, SHALL match literally, and SHALL have at least 3 characters once trimmed.

#### Scenario: A part of the name matches
- **WHEN** a store has the tax zones `Peninsula and Balearic Islands` and `Canary Islands`, and a caller finds the tax zones of that store by the name `peninsula`
- **THEN** the answer is only `Peninsula and Balearic Islands`

#### Scenario: Wildcards match literally
- **WHEN** a caller finds tax zones by the name `%%%` and no name contains that text
- **THEN** the answer is empty

#### Scenario: Text too short
- **WHEN** a caller finds tax zones by a name with 2 characters once trimmed
- **THEN** the caller receives an invalid-query failure
