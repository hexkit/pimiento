# Spec Delta

## Purpose

Announces created and deleted stores on a message broker, so other applications can keep references to stores without the store application knowing them.

## ADDED Requirements

### Requirement: Announce a created store
The system SHALL publish one `store.stores.created` message after it stores a new store. The message SHALL be published only after the store is stored. A refused create SHALL publish nothing.

#### Scenario: A created store is announced
- **WHEN** an internal caller creates the store `Acme Outlet North` and it is stored with the identifier 2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b
- **THEN** the system publishes one `store.stores.created` message whose body is `{"ids":["2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b"]}`

#### Scenario: A refused create is not announced
- **WHEN** a create is refused because the name is invalid or already used
- **THEN** the system publishes no message

### Requirement: Announce a deleted store
The system SHALL publish one `store.stores.deleted` message after it deletes a store. The message SHALL be published only after the deletion is committed. A delete of a missing store or a malformed identifier SHALL publish nothing.

#### Scenario: A deleted store is announced
- **WHEN** an internal caller deletes the store 2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b
- **THEN** the system publishes one `store.stores.deleted` message whose body is `{"ids":["2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b"]}`

#### Scenario: A delete of a missing store is not announced
- **WHEN** an internal caller deletes a store that does not exist
- **THEN** the delete is a store-not-found failure
- **AND** the system publishes no message

### Requirement: Store events exchange
Both messages SHALL go to the durable topic exchange `stores.events`, with the message identifier as the routing key and as the AMQP `subject` property. The body SHALL be a JSON object with one property, `ids`, a list of store identifiers in lowercase.

#### Scenario: A consumer binds by routing key
- **WHEN** a queue is bound to `stores.events` with the key `store.stores.deleted` only
- **THEN** it receives deleted messages and no created messages

#### Scenario: Messages sharing a queue are told apart by subject
- **WHEN** a queue is bound with both keys
- **THEN** each message it receives carries its identifier as `subject`

### Requirement: Store event delivery
Publishing SHALL NOT change the result of a create or a delete that was stored. The store service SHALL retry a send that certainly did not reach the broker, and SHALL drain pending sends for up to 10 seconds when it stops.

#### Scenario: The store service stops
- **WHEN** the store service receives `SIGTERM` while a message is pending
- **THEN** it stops accepting calls, waits for the calls in progress, and drains pending sends before it closes the broker connection
