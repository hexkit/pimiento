# Spec Delta

## Purpose

Keeps the fulfillment application's references to stores: the store identifiers fulfillment data may point at, kept in step with the store application's events, and resolvable through the store service.

## ADDED Requirements

### Requirement: Store reference
The fulfillment application SHALL record a store reference as the store's identifier, in lowercase, and the time fulfillment recorded it. It SHALL hold at most one reference per identifier and SHALL NOT record any other store data.

#### Scenario: A reference holds the identifier and a time
- **WHEN** fulfillment records a reference for the store 2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b
- **THEN** the reference holds that identifier and the time it was recorded
- **AND** it holds no store name

### Requirement: A deleted store is never referenced again
Once fulfillment applies a store's deletion, it SHALL hold no reference to that store, and SHALL NOT record one afterwards, whatever event, redelivery, or resolve comes later.

#### Scenario: A created event after the deleted event adds nothing
- **WHEN** fulfillment applies `store.stores.deleted` for a store and then `store.stores.created` for the same store
- **THEN** it holds no reference to that store

#### Scenario: An add racing a removal adds nothing
- **WHEN** an add and a removal of the same store run at the same time
- **THEN** fulfillment holds no reference to that store
- **AND** a later add for that store records nothing

### Requirement: Apply created stores
For each identifier of a `store.stores.created` message, fulfillment SHALL record a store reference, unless the store's deletion was already applied. Malformed identifiers SHALL be ignored. Applying the same message again SHALL change nothing.

#### Scenario: A created store is referenced
- **WHEN** the listener receives `store.stores.created` with `ids` `["2F1E4C3A-6B7D-4E8F-9A0B-1C2D3E4F5A6B","not-a-uuid"]`
- **THEN** fulfillment holds a reference to 2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b
- **AND** no other reference

### Requirement: Apply deleted stores
For each identifier of a `store.stores.deleted` message, fulfillment SHALL record that the store was deleted and remove its reference, and with it every fulfillment row that points at the reference. Applying the same message again, or a deletion of a store fulfillment never referenced, SHALL change nothing else.

#### Scenario: A deletion of an unknown store is recorded
- **WHEN** the listener receives `store.stores.deleted` for a store fulfillment never referenced
- **THEN** the message is accepted
- **AND** a later `store.stores.created` for that store adds no reference

### Requirement: Look up stores in the store service
Fulfillment SHALL be able to ask the internal store service which of a list of identifiers belong to existing stores, waiting at most 5 seconds. When the store service cannot be reached, does not answer in time, or answers with a failure, the lookup SHALL be a store-directory-unavailable failure.

#### Scenario: Existing stores are found
- **WHEN** fulfillment asks for two identifiers and the store service has one of them
- **THEN** the lookup answers that one identifier

#### Scenario: The store service is down
- **WHEN** fulfillment asks for an identifier and the store service cannot be reached
- **THEN** the lookup is a store-directory-unavailable failure

### Requirement: Fulfillment listener service
Fulfillment SHALL apply store events through an internal listener service, `@pimiento/backend-fulfillment-amqp`, separate from the fulfillment gRPC service. It SHALL consume the queue `fulfillment.stores.events`, tell the two events apart by their `subject`, and accept a message only after its change is committed. Several instances SHALL consume the same queue at once.

#### Scenario: Both events arrive through one queue
- **WHEN** a store is created and then deleted
- **THEN** the listener receives both messages from `fulfillment.stores.events`
- **AND** fulfillment ends with no reference to that store

#### Scenario: A message no handler reads is dead-lettered
- **WHEN** the listener receives a message with an unknown `subject` or a body that is not `{"ids":[...]}`
- **THEN** the message is rejected and moved to `fulfillment.stores.events.dead`

### Requirement: Listener database failures
When the fulfillment database cannot be reached while applying a message, the listener SHALL release the message for redelivery and change nothing.

#### Scenario: The database is down
- **WHEN** the listener receives `store.stores.created` and the fulfillment database cannot be reached
- **THEN** the message is released
- **AND** it is applied once the database is back
