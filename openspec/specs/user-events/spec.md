# user-events Specification

## Purpose
Announces facts about users on a message broker, so other applications can react without auth knowing them.

## Requirements

### Requirement: Announce a created user
The system SHALL publish one message to the `users.created` exchange after it stores a new user, whether the user was created with a password or from an ID token, by an internal caller or through self-service sign-up. The message SHALL be published only after the user is stored.

#### Scenario: A user created with a password is announced
- **WHEN** an internal caller creates a user with a password and the system stores it with ID 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the `users.created` exchange receives one message whose `ids` is `["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]`

#### Scenario: A user created from an ID token is announced
- **WHEN** an internal caller creates a user from a verified ID token
- **THEN** the `users.created` exchange receives one message whose `ids` holds the new user's ID

#### Scenario: A self-service sign-up is announced
- **WHEN** a shopper signs up with an email and a password
- **THEN** the `users.created` exchange receives one message whose `ids` holds the new user's ID

#### Scenario: Two creates are two messages
- **WHEN** two users are created one after the other
- **THEN** the `users.created` exchange receives two messages, each with one ID

### Requirement: No announcement without a stored user
The system SHALL NOT publish to `users.created` when a create is refused or nothing new is stored.

#### Scenario: A refused create publishes nothing
- **WHEN** a caller creates a user with an email another user already has
- **THEN** the caller receives the email-already-used failure
- **AND** the `users.created` exchange receives no message

#### Scenario: An invalid create publishes nothing
- **WHEN** a caller creates a user with a password of seven code points
- **THEN** the caller receives the invalid-user failure
- **AND** the `users.created` exchange receives no message

#### Scenario: Signing in with an ID token of an existing user publishes nothing
- **WHEN** a user signs in with an ID token whose identity is already linked
- **THEN** the `users.created` exchange receives no message

### Requirement: Message body
The message body SHALL be a UTF-8 JSON object with exactly one property, `ids`, an array of user ID strings. Each create SHALL publish an array with exactly the one ID it stored.

#### Scenario: The body is the ID list
- **WHEN** the system announces the user 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the message body is `{"ids":["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]}`

### Requirement: Fanout delivery
`users.created` SHALL be a durable fanout exchange. Every queue bound to it SHALL receive its own copy of each message, whatever binding key it used.

#### Scenario: Every bound queue gets a copy
- **WHEN** two queues are bound to `users.created` and a user is created
- **THEN** each queue holds one message with that user's ID

#### Scenario: The local broker has a queue to inspect
- **WHEN** a developer starts the local dev dependencies and signs up
- **THEN** the `dev.users.created` queue on the local broker holds the message

### Requirement: Publishing never fails a create
A create SHALL succeed once the user is stored, whatever happens to the message.

#### Scenario: Sign-up succeeds while the broker is down
- **WHEN** the broker is stopped and a shopper signs up
- **THEN** the sign-up succeeds and the user is stored

#### Scenario: A missing exchange does not fail the create
- **WHEN** the broker has no `users.created` exchange and a user is created
- **THEN** the create succeeds
- **AND** the auth service logs that the message was not published

### Requirement: Retry sends that did not reach the broker
When a send certainly did not reach the broker, because the broker was unreachable or settled the message as released or modified, the system SHALL retry it with backoff, for at most 10 attempts and one minute. Each attempt SHALL wait at most 5 seconds.

#### Scenario: A broker restart loses nothing
- **WHEN** the broker is stopped, a shopper signs up, and the broker starts again within 30 seconds
- **THEN** the `users.created` exchange receives the message for that user once

#### Scenario: A long outage gives the message up
- **WHEN** the broker stays stopped for more than a minute after a shopper signs up
- **THEN** the exchange never receives that message, even after the broker returns

### Requirement: No message is published twice
The system SHALL NOT retry a send that may have reached the broker, or that the broker rejected. Delivery is at most once.

#### Scenario: A send in doubt is not repeated
- **WHEN** an attempt leaves the auth service and the broker answers after 5 seconds
- **THEN** the system does not send the message again

### Requirement: Log a message given up
When the system gives up a message, it SHALL log the exchange address, the reason, the number of attempts, and whether the send was in doubt. The log line SHALL NOT contain the message body.

#### Scenario: A long outage is logged
- **WHEN** the broker stays stopped for more than a minute after a shopper signs up
- **THEN** the auth service logs that the message to `/exchanges/users.created` was given up
- **AND** the log line does not contain the message body

#### Scenario: A send in doubt is logged
- **WHEN** an attempt leaves the auth service and the broker answers after 5 seconds
- **THEN** the auth service logs that the message was given up in doubt

### Requirement: Drain on a graceful stop
On `SIGTERM` or `SIGINT` the auth service SHALL stop accepting calls, finish the calls in progress, and then wait up to 10 seconds for pending sends, retries included, before it closes the broker connection. A second stop signal during that time SHALL NOT cut the stop short. A message still pending after that SHALL be given up and logged. A process killed without a stop signal loses its pending messages.

#### Scenario: A stop during a short outage delivers the message
- **WHEN** the broker is stopped, a shopper signs up, the auth service receives `SIGTERM`, and the broker starts again within 5 seconds
- **THEN** the `users.created` exchange receives the message for that user
- **AND** the auth service then exits

#### Scenario: A stop during a long outage logs the message
- **WHEN** the broker is stopped, a shopper signs up, and the auth service receives `SIGTERM`
- **THEN** the auth service exits within about 10 seconds of finishing its calls
- **AND** it logs that the message was given up because the connection closed

### Requirement: Broker configuration
The auth service SHALL read the broker location from `PIMIENTO_AMQP_URL`: an `amqp` or `amqps` URL with an ASCII user and password, a host, an optional port, and a virtual host as its only path segment, with no query and no fragment. An invalid value SHALL stop the service at startup with a message that does not contain the value.

#### Scenario: A valid URL starts the service
- **WHEN** `PIMIENTO_AMQP_URL` is `amqp://pimiento:pimiento@127.0.0.1:5672/pimiento`
- **THEN** the auth service starts and publishes to the `pimiento` virtual host

#### Scenario: A URL without a virtual host stops startup
- **WHEN** `PIMIENTO_AMQP_URL` is `amqp://pimiento:secret@127.0.0.1:5672`
- **THEN** the auth service stops at startup
- **AND** the message names `PIMIENTO_AMQP_URL` and contains neither `pimiento:secret` nor `secret`

#### Scenario: An http URL stops startup
- **WHEN** `PIMIENTO_AMQP_URL` is `http://pimiento:pimiento@127.0.0.1:5672/pimiento`
- **THEN** the auth service stops at startup

#### Scenario: A URL with a query stops startup
- **WHEN** `PIMIENTO_AMQP_URL` is `amqp://pimiento:pimiento@127.0.0.1:5672/pimiento?heartbeat=0`
- **THEN** the auth service stops at startup

### Requirement: Start without a broker
A broker that is unreachable at startup SHALL NOT stop the auth service. This is a target the service does not meet yet: `framework-cqrs-amqp@0.4.0` rejects when its first broker connection fails, and `startAuthGrpcServer` waits for it before listening, so a broker that is down at startup stops the service. An outage after startup behaves as this specification describes.

#### Scenario: A stopped broker does not stop startup (open)
- **WHEN** `PIMIENTO_AMQP_URL` is valid and no broker listens at it
- **THEN** the auth service starts and serves requests
