# Spec Delta

## Purpose

Announces created and deleted tax classes on a message broker, so other applications can keep references to tax classes without the tax application knowing them.

## ADDED Requirements

### Requirement: Announce created tax classes
The system SHALL publish one `tax.tax-classes.created` message after it stores the tax classes of a create, with the identifier of each. A refused create SHALL publish nothing.

#### Scenario: Created tax classes are announced
- **WHEN** an internal caller creates the tax classes Books and Shipping in one call and they are stored
- **THEN** the system publishes one `tax.tax-classes.created` message whose `ids` are the identifiers of both

#### Scenario: A refused create is not announced
- **WHEN** a create is refused because a name is invalid or already used
- **THEN** the system publishes no message

### Requirement: Announce deleted tax classes
The system SHALL publish one `tax.tax-classes.deleted` message after it deletes tax classes, with the identifier of each. A refused delete SHALL publish nothing.

#### Scenario: A deleted tax class is announced
- **WHEN** an internal caller deletes a tax class that no tax rule names
- **THEN** the system publishes one `tax.tax-classes.deleted` message whose `ids` hold its identifier

#### Scenario: A refused delete is not announced
- **WHEN** a delete is refused because a tax rule names the tax class
- **THEN** the system publishes no message

### Requirement: Announce tax classes deleted with their store
When tax applies the deletion of a store, the system SHALL publish a `tax.tax-classes.deleted` message with the identifiers of the tax classes that went away with it. A store without tax classes SHALL publish nothing.

#### Scenario: A store with tax classes is deleted
- **WHEN** a store with two tax classes is deleted and tax applies the event
- **THEN** the system publishes one `tax.tax-classes.deleted` message with both identifiers

#### Scenario: A store without tax classes is deleted
- **WHEN** a store without tax classes is deleted and tax applies the event
- **THEN** the system publishes no message

### Requirement: Tax class events exchange
Both messages SHALL go to the durable topic exchange `tax-classes.events`, with the message identifier as the routing key and as the AMQP `subject` property. The body SHALL be a JSON object with one property, `ids`, a list of tax class identifiers in lowercase. A message SHALL be published only after the change it announces is committed, and publishing SHALL NOT change the result of a change that was stored.

#### Scenario: A consumer binds by routing key
- **WHEN** a queue is bound to `tax-classes.events` with the key `tax.tax-classes.deleted` only
- **THEN** it receives deleted messages and no created messages

#### Scenario: Messages sharing a queue are told apart by subject
- **WHEN** a queue is bound with both keys
- **THEN** each message it receives carries its identifier as `subject`
