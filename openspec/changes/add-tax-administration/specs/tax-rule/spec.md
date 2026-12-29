# Spec Delta

## ADDED Requirements

### Requirement: Change tax rules through their tax
A caller SHALL be able to name a tax when it updates or deletes tax rules of a store. The system SHALL then refuse a tax rule of another tax with a tax-rule-not-found failure and change nothing. Without a tax, the system SHALL check only the store.

#### Scenario: Tax rule of the tax
- **WHEN** a caller updates a tax rule and names its tax
- **THEN** the system changes the tax rule

#### Scenario: Tax rule of another tax
- **WHEN** a caller deletes two tax rules, names a tax, and one of the rules belongs to another tax
- **THEN** the caller receives a tax-rule-not-found failure
- **AND** both tax rules remain

#### Scenario: No tax named
- **WHEN** a caller updates a tax rule of the store and names no tax
- **THEN** the system changes the tax rule
