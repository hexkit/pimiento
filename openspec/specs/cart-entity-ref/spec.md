# cart-entity-ref Specification

## Purpose

Keeps the references of the cart application to stores and users in step with the applications that own them, so that no cart outlives either.

## Requirements

### Requirement: Carts follow their store and their user
The cart application SHALL hold a reference to the store and the user of every cart, and SHALL delete the carts of a store or a user once it applies their deletion, completed ones too.

#### Scenario: Deleted user
- **WHEN** a user with an open and a completed cart is deleted and the cart application applies it
- **THEN** neither cart exists, nor any address in them

#### Scenario: Deleted store
- **WHEN** a store is deleted and the cart application applies it
- **THEN** no cart of that store exists
- **AND** the carts of the same users in other stores stay

### Requirement: A deleted store or user is never referenced again
Once the cart application applies a deletion, it SHALL NOT record a reference to that store or user again, whatever the order of events, redeliveries, and new carts.

#### Scenario: Created after deleted
- **WHEN** the deleted event of a user is applied before their created event
- **THEN** no reference to that user exists

#### Scenario: Cart created during a deletion
- **WHEN** a cart is created for a user while their deletion is applied
- **THEN** no cart of that user remains

### Requirement: Look up stores and users in their services
When a cart names a store or a user without a reference, the cart application SHALL ask the service that owns it, and SHALL store nothing when that service cannot be reached.

#### Scenario: Created event not applied yet
- **WHEN** a user who just signed up creates a cart and their created event has not been applied
- **THEN** the cart is stored

#### Scenario: Auth service down
- **WHEN** the user has no reference and the auth service cannot be reached
- **THEN** the caller receives a user-directory-unavailable failure
- **AND** the system stores no cart
