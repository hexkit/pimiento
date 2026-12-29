# Spec Delta

## ADDED Requirements

### Requirement: Tax pages
The `Taxes` section of a store SHALL have pages for its taxes, tax zones, tax classes, and tax requirements, and a page for each tax, tax zone, and tax requirement. An admin or a manager of the store SHALL use all of them, and anyone else SHALL get a not-found page. The lists of taxes, tax zones, and tax requirements SHALL be paged and SHALL show the first matches while the user types at least 3 characters of a name.

#### Scenario: Find a tax by name
- **WHEN** a manager types `iva` in the search of the taxes
- **THEN** the first taxes whose name contains it appear, each a link to its page

#### Scenario: Store without taxes
- **WHEN** a manager opens the taxes of a store that has none
- **THEN** the page says to create a tax zone, then a tax, then its tax rules, with a link to the tax zones

#### Scenario: Deletion refused
- **WHEN** a manager confirms the deletion of a tax zone that a tax uses
- **THEN** the page says that a tax or a condition uses it, and the tax zone remains

### Requirement: Tax zone form
A manager SHALL add, change, and remove the areas of a tax zone, each included or excluded, with a country and optionally a province, a city, and a postal code that is exact, a prefix, or a range. Countries and provinces SHALL be chosen by name, and several of them, or several postal codes, SHALL be added at once as one area each.

#### Scenario: Exclude a province
- **WHEN** a manager includes Spain, excludes Santa Cruz de Tenerife, and saves
- **THEN** the tax zone shows both areas by name

#### Scenario: Several countries at once
- **WHEN** a manager picks France, Italy, and Portugal to include and adds them
- **THEN** the form has three more included areas, each removable on its own

#### Scenario: No included area
- **WHEN** a manager saves a tax zone with only excluded areas
- **THEN** the form says that at least one area must be included and keeps what the manager entered

### Requirement: Tax form
A manager SHALL set the name, tax zone, place, effect, rounding, and inclusion of a tax, and its relations with other taxes of the store. The scope SHALL be chosen when the tax is created and shown without a control afterwards. A tax for the whole order SHALL offer no relations.

#### Scenario: Create a tax
- **WHEN** a manager creates a tax in a tax zone
- **THEN** the list shows the new tax with a link to its page
- **AND** its page says that the tax applies to nothing until it has a tax rule

#### Scenario: Choices explained
- **WHEN** a manager chooses the place, the effect, or a relation of a tax
- **THEN** each choice says in plain words what it does

#### Scenario: Relations in a cycle
- **WHEN** a manager saves relations that form a cycle
- **THEN** the form says so and keeps what the manager entered

### Requirement: Tax rule form
The page of a tax SHALL list its tax rules by rank, each described in words, and say that the first one that matches decides. A manager SHALL create, change, and delete them, with every kind of treatment and condition that the tax application accepts for the scope of the tax. A percentage SHALL be typed as a percentage.

#### Scenario: Percentage
- **WHEN** a manager types the rate `5.2` and saves
- **THEN** the stored rate is exactly 0.052
- **AND** the list shows 5.2%

#### Scenario: Proposed rank
- **WHEN** the highest rank of a tax is 30 and a manager starts a new tax rule
- **THEN** the form proposes the rank 40

#### Scenario: Rank already used
- **WHEN** a manager saves a rank that another tax rule of the tax has
- **THEN** the form says so and keeps what the manager entered

#### Scenario: Save without changes
- **WHEN** a manager opens a tax rule that has conditions of every kind and saves it without changes
- **THEN** the stored tax rule has the same match, validity, and treatment

#### Scenario: Tax for the whole order
- **WHEN** a manager creates a tax rule for a tax of the whole order
- **THEN** the form offers a fixed fee and untaxed, and no other treatment

### Requirement: Tax requirement form
A manager SHALL set the name of a tax requirement and its steps in order, each with a name, optional instructions, and who completes it. The scope SHALL be chosen at creation and shown without a control afterwards.

#### Scenario: Reorder steps
- **WHEN** a manager moves the second step before the first and saves
- **THEN** the tax requirement has the steps in the new order
