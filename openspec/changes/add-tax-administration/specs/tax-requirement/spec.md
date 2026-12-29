# Spec Delta

## ADDED Requirements

### Requirement: Find tax requirements by name
The system SHALL accept a part of a name as a filter when it finds tax requirements, combined with every other filter, and SHALL answer the tax requirements whose name contains it, ignoring case, in the usual order. The text SHALL be trimmed, SHALL match literally, and SHALL have at least 3 characters once trimmed.

#### Scenario: A part of the name matches
- **WHEN** a store has the tax requirements `Valid VAT number` and `Reduced mobility recognition`, and a caller finds the tax requirements of that store by the name `vat n`
- **THEN** the answer is only `Valid VAT number`

#### Scenario: Wildcards match literally
- **WHEN** a caller finds tax requirements by the name `%%%` and no name contains that text
- **THEN** the answer is empty

#### Scenario: Text too short
- **WHEN** a caller finds tax requirements by a name with 2 characters once trimmed
- **THEN** the caller receives an invalid-query failure
