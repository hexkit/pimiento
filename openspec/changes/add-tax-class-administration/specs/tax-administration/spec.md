# Spec Delta

## Purpose

Lets admins and store managers set up the taxes of a store in the storefront administration.

## ADDED Requirements

### Requirement: Tax class page
The administration of a store SHALL have a `Taxes` section where an admin or a manager of the store lists its tax classes page by page, filters them by a part of the name, creates one, renames one, and deletes one after a confirmation. The page and the filter SHALL be part of the address. A user who does not administer the store SHALL get a not-found page.

#### Scenario: Create a tax class
- **WHEN** a manager submits the name Books
- **THEN** the list shows Books without a manual reload

#### Scenario: Filter by name
- **WHEN** a manager filters by `book`
- **THEN** the list shows only the tax classes whose name contains it
- **AND** moving to the next page keeps the filter

#### Scenario: Name already used
- **WHEN** a manager submits a name that another tax class of the store has
- **THEN** the form says so and keeps what the manager typed

#### Scenario: Delete a tax class in use
- **WHEN** a manager confirms the deletion of a tax class that a tax rule names
- **THEN** the page says that a tax rule uses it, and the tax class remains

#### Scenario: Confirm a deletion
- **WHEN** a manager starts to delete a tax class
- **THEN** the page asks to confirm before it deletes anything

#### Scenario: Filter too short
- **WHEN** a manager opens the page with a filter of 2 characters in the address
- **THEN** the page shows every tax class

#### Scenario: Surrounding spaces
- **WHEN** a store has the tax class Books and a manager submits the name `Books` followed by a space
- **THEN** the form says that the name is already used

#### Scenario: Store without tax classes
- **WHEN** a manager opens the page of a store that has none
- **THEN** the page says what a tax class is for, with an example, and offers the form to create the first one
