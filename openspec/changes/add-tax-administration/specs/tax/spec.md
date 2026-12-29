# Spec Delta

## ADDED Requirements

### Requirement: Find taxes by name
The system SHALL accept a part of a name as a filter when it finds taxes, combined with every other filter, and SHALL answer the taxes whose name contains it, ignoring case, in the usual order. The text SHALL be trimmed, SHALL match literally, and SHALL have at least 3 characters once trimmed.

#### Scenario: A part of the name matches
- **WHEN** a store has the taxes `IVA general` and `IGIC`, and a caller finds the taxes of that store by the name `iva g`
- **THEN** the answer is only `IVA general`

#### Scenario: Wildcards match literally
- **WHEN** a caller finds taxes by the name `%%%` and no name contains that text
- **THEN** the answer is empty

#### Scenario: Text too short
- **WHEN** a caller finds taxes by a name with 2 characters once trimmed
- **THEN** the caller receives an invalid-query failure
