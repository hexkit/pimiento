# Spec Delta

## ADDED Requirements

### Requirement: Store of a cart over HTTP
A cart SHALL answer its store with its identifier and its current name. A creation in a store that does not exist SHALL be refused before anything is stored.

#### Scenario: Name of the store
- **WHEN** a user lists their carts in two stores
- **THEN** each cart has the identifier and the name of its store

#### Scenario: Unknown store
- **WHEN** a user creates a cart in a store that does not exist
- **THEN** the response status is 404 with the code `store-not-found`
- **AND** nothing is stored

#### Scenario: Store deleted meanwhile
- **WHEN** a store was deleted and its carts are not deleted yet
- **THEN** the list leaves them out
