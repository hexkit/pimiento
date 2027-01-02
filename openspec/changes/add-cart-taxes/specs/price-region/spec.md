# Spec Delta

## ADDED Requirements

### Requirement: Prices with or without taxes
A price region SHALL say whether the prices of its store include taxes in its countries, for product variants and for shipping options. A store SHALL change it at any time. A price region SHALL include them unless its store says otherwise.

#### Scenario: Two customs
- **WHEN** a store has a price region for Spain whose prices include taxes and one for the United States whose prices do not
- **THEN** each answers its own

#### Scenario: Price region from before
- **WHEN** a price region existed before this could be said
- **THEN** its prices include taxes

#### Scenario: Changed later
- **WHEN** a store says that the prices of a price region no longer include taxes
- **THEN** the next read of an open cart there adds them to its prices
- **AND** a completed cart does not change
