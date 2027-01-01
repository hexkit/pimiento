# Spec Delta

## ADDED Requirements

### Requirement: Country of an addition
A caller MAY name the country whose prices the user saw when it adds items. The system SHALL then add them only when the cart is for that country at the moment they are stored.

#### Scenario: Same country
- **WHEN** a cart is for Spain and a caller adds a variant and names Spain
- **THEN** the cart has the item

#### Scenario: Another country
- **WHEN** a cart is for Portugal and a caller adds a variant and names Spain
- **THEN** the caller receives a cart-country-changed failure
- **AND** the cart does not change

#### Scenario: Country changed at the same time
- **WHEN** a caller adds a variant and names Spain, and another request changes the cart to Portugal at the same time
- **THEN** either the cart had the item before its country changed, or the caller receives a cart-country-changed failure

#### Scenario: No country named
- **WHEN** a caller adds a variant without naming a country
- **THEN** the cart has the item, whatever its country
