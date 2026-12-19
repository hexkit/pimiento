# Spec Delta

## MODIFIED Requirements

### Requirement: Announce a created user
The system SHALL publish one message to the `users.events` exchange with the routing key `auth.users.created` after it stores a new user, whether the user was created with a password or from an ID token, by an internal caller or through self-service sign-up. The message SHALL be published only after the user is stored.

#### Scenario: A user created with a password is announced
- **WHEN** an internal caller creates a user with a password and the system stores it with ID 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the `users.events` exchange receives one message with the routing key `auth.users.created` whose `ids` is `["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]`

#### Scenario: A user created from an ID token is announced
- **WHEN** an internal caller creates a user from a verified ID token
- **THEN** the `users.events` exchange receives one `auth.users.created` message whose `ids` holds the new user's ID

#### Scenario: A self-service sign-up is announced
- **WHEN** a shopper signs up with an email and a password
- **THEN** the `users.events` exchange receives one `auth.users.created` message whose `ids` holds the new user's ID

#### Scenario: Two creates are two messages
- **WHEN** two users are created one after the other
- **THEN** the `users.events` exchange receives two `auth.users.created` messages, each with one ID

### Requirement: No announcement without a stored user
The system SHALL NOT publish an `auth.users.created` message when a create is refused or nothing new is stored.

#### Scenario: A refused create publishes nothing
- **WHEN** a caller creates a user with an email another user already has
- **THEN** the caller receives the email-already-used failure
- **AND** the `users.events` exchange receives no message

#### Scenario: An invalid create publishes nothing
- **WHEN** a caller creates a user with a password of seven code points
- **THEN** the caller receives the invalid-user failure
- **AND** the `users.events` exchange receives no message

#### Scenario: Signing in with an ID token of an existing user publishes nothing
- **WHEN** a user signs in with an ID token whose identity is already linked
- **THEN** the `users.events` exchange receives no message

### Requirement: Message body
The message body SHALL be a UTF-8 JSON object with exactly one property, `ids`, an array of user ID strings. Each create SHALL publish an array with exactly the one ID it stored. Each delete SHALL publish an array with exactly the IDs it removed, in lowercase.

#### Scenario: The body is the ID list
- **WHEN** the system announces the user 6a920dea-cce7-4360-ab93-1dfe2b7477a2 as created or as deleted
- **THEN** the message body is `{"ids":["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]}`

#### Scenario: A delete of two users is one body
- **WHEN** an internal caller deletes stored users A and B in one call
- **THEN** the message body is `{"ids":[...]}` with the identifiers of A and B

### Requirement: Fanout delivery
`users.events` SHALL be a durable topic exchange. Every queue bound to it with a message's routing key SHALL receive its own copy of that message, and a queue bound with neither routing key SHALL receive none.

#### Scenario: Every bound queue gets a copy
- **WHEN** two queues are bound to `users.events` with the routing key `auth.users.created` and a user is created
- **THEN** each queue holds one message with that user's ID

#### Scenario: A queue gets only the events it binds
- **WHEN** a queue is bound to `users.events` only with the routing key `auth.users.deleted` and a user is created
- **THEN** that queue holds no message

#### Scenario: The local broker has a queue to inspect
- **WHEN** a developer starts the local dev dependencies and signs up
- **THEN** the `dev.users.events` queue on the local broker holds the message

### Requirement: Publishing never fails a create
A create or a delete SHALL succeed once the change is committed, whatever happens to the message.

#### Scenario: Sign-up succeeds while the broker is down
- **WHEN** the broker is stopped and a shopper signs up
- **THEN** the sign-up succeeds and the user is stored

#### Scenario: A delete succeeds while the broker is down
- **WHEN** the broker is stopped and an internal caller deletes a stored user
- **THEN** the delete succeeds and the user is gone

#### Scenario: A missing exchange does not fail the create
- **WHEN** the broker has no `users.events` exchange and a user is created
- **THEN** the create succeeds
- **AND** the auth service logs that the message was not published

### Requirement: Retry sends that did not reach the broker
When a send certainly did not reach the broker, because the broker was unreachable or settled the message as released or modified, the system SHALL retry it with backoff, for at most 10 attempts and one minute. Each attempt SHALL wait at most 5 seconds.

#### Scenario: A broker restart loses nothing
- **WHEN** the broker is stopped, a shopper signs up, and the broker starts again within 30 seconds
- **THEN** the `users.events` exchange receives the `auth.users.created` message for that user once

#### Scenario: A long outage gives the message up
- **WHEN** the broker stays stopped for more than a minute after a shopper signs up
- **THEN** the exchange never receives that message, even after the broker returns

### Requirement: Log a message given up
When the system gives up a message, it SHALL log the exchange address, the reason, the number of attempts, and whether the send was in doubt. The log line SHALL NOT contain the message body.

#### Scenario: A long outage is logged
- **WHEN** the broker stays stopped for more than a minute after a shopper signs up
- **THEN** the auth service logs that the message to `/exchanges/users.events/auth.users.created` was given up
- **AND** the log line does not contain the message body

#### Scenario: A send in doubt is logged
- **WHEN** an attempt leaves the auth service and the broker answers after 5 seconds
- **THEN** the auth service logs that the message was given up in doubt

### Requirement: Drain on a graceful stop
On `SIGTERM` or `SIGINT` the auth service SHALL stop accepting calls, finish the calls in progress, and then wait up to 10 seconds for pending sends, retries included, before it closes the broker connection. A second stop signal during that time SHALL NOT cut the stop short. A message still pending after that SHALL be given up and logged. A process killed without a stop signal loses its pending messages.

#### Scenario: A stop during a short outage delivers the message
- **WHEN** the broker is stopped, a shopper signs up, the auth service receives `SIGTERM`, and the broker starts again within 5 seconds
- **THEN** the `users.events` exchange receives the `auth.users.created` message for that user
- **AND** the auth service then exits

#### Scenario: A stop during a long outage logs the message
- **WHEN** the broker is stopped, a shopper signs up, and the auth service receives `SIGTERM`
- **THEN** the auth service exits within about 10 seconds of finishing its calls
- **AND** it logs that the message was given up because the connection closed

## ADDED Requirements

### Requirement: Announce deleted users
The system SHALL publish one message to the `users.events` exchange with the routing key `auth.users.deleted` after each delete that removes at least one user, whether an internal caller or an admin over HTTP asked for it. The message SHALL hold every identifier that delete removed and no other, and SHALL be published only after the delete is committed. A delete that removes no user SHALL publish nothing.

#### Scenario: A deleted user is announced
- **WHEN** an internal caller deletes the stored user 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the `users.events` exchange receives one message with the routing key `auth.users.deleted` whose `ids` is `["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]`

#### Scenario: A delete of many users is one message
- **WHEN** an internal caller deletes stored users A and B and a UUID that no user has, in one call
- **THEN** the exchange receives one `auth.users.deleted` message whose `ids` holds exactly the identifiers of A and B

#### Scenario: A delete that removes nobody publishes nothing
- **WHEN** an internal caller deletes only identifiers that no user has
- **THEN** the `users.events` exchange receives no message

#### Scenario: A refused delete publishes nothing
- **WHEN** an internal caller deletes 51 identifiers
- **THEN** the caller receives the invalid-user-ids failure
- **AND** the `users.events` exchange receives no message

### Requirement: Message subject
Every message the system publishes to `users.events` SHALL carry its routing key in the AMQP `subject` property, `auth.users.created` or `auth.users.deleted`, so consumers reading both from one queue tell them apart.

#### Scenario: A created user carries its subject
- **WHEN** a shopper signs up
- **THEN** the message the `dev.users.events` queue holds has the subject `auth.users.created`

#### Scenario: A deleted user carries its subject
- **WHEN** an internal caller deletes a stored user
- **THEN** the message the `dev.users.events` queue holds has the subject `auth.users.deleted`
