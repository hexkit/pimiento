# Spec Delta

## Purpose

Keeps the store application's references to auth users: the user identifiers store data may point at, kept in step with auth's user events, and resolved through auth when an event has not arrived yet.

## ADDED Requirements

### Requirement: User reference
The store application SHALL record a user reference as the user's identifier, in lowercase, and the time the store application recorded it. It SHALL hold at most one reference per identifier and SHALL NOT record any other user data.

#### Scenario: A reference holds the identifier and a time
- **WHEN** the store application records a reference for the user 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the reference holds that identifier and the time it was recorded
- **AND** it holds no email, role, or name

#### Scenario: A second record keeps one reference
- **WHEN** the store application records a reference for a user that already has one
- **THEN** one reference remains, with its first recorded time

### Requirement: A deleted user is never referenced again
Once the store application applies a user's deletion, it SHALL hold no reference to that user, and SHALL NOT record one afterwards, whatever event, redelivery, or resolve comes later.

#### Scenario: A created event after the deleted event adds nothing
- **WHEN** the store application applies `auth.users.deleted` for a user and then `auth.users.created` for the same user
- **THEN** it holds no reference to that user

#### Scenario: A redelivered created event adds nothing
- **WHEN** the store application applies `auth.users.created` for a user, then `auth.users.deleted`, then the same `auth.users.created` message again
- **THEN** it holds no reference to that user

#### Scenario: A resolve racing a delete adds nothing
- **WHEN** a resolve learns from auth that a user exists, the store application applies `auth.users.deleted` for that user, and the resolve then records the reference
- **THEN** it holds no reference to that user
- **AND** the resolve ends with a user-not-found failure

### Requirement: Apply created users
For each identifier of an `auth.users.created` message, the store application SHALL record a user reference, unless the user's deletion was already applied. Applying the same message again SHALL change nothing.

#### Scenario: A created user is referenced
- **WHEN** the listener receives `auth.users.created` with `ids` `["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]`
- **THEN** the store application holds a reference to that user

#### Scenario: A repeated created event changes nothing
- **WHEN** the listener receives the same `auth.users.created` message twice
- **THEN** the store application holds one reference, with the time of the first

### Requirement: Apply deleted users
For each identifier of an `auth.users.deleted` message, the store application SHALL record that the user was deleted and remove the user's reference, and with it every store row that points at the reference. Applying the same message again, or a deletion of a user it never referenced, SHALL change nothing else.

#### Scenario: A deleted user stops managing stores
- **WHEN** a user manages stores A and B and the listener receives `auth.users.deleted` for that user
- **THEN** the store application holds no reference to that user
- **AND** neither store A nor store B lists that user as a manager

#### Scenario: A deletion of an unknown user is recorded
- **WHEN** the listener receives `auth.users.deleted` for a user the store application never referenced
- **THEN** the message is accepted
- **AND** a later `auth.users.created` for that user adds no reference

### Requirement: Resolve a user
Before a write that must point at a user, the store application SHALL look for the user's reference. When it holds none, it SHALL ask the internal auth user service, by identifier, whether the user exists, waiting at most 5 seconds. When auth has the user, it SHALL record the reference and continue. A read SHALL NOT resolve users.

#### Scenario: A referenced user needs no call to auth
- **WHEN** the store application holds a reference to a user and a write points at that user
- **THEN** auth receives no call
- **AND** the write proceeds

#### Scenario: A user whose created event has not arrived is resolved
- **WHEN** auth has stored a user, the listener has not yet applied its `auth.users.created`, and a write points at that user
- **THEN** the store application asks auth for that identifier
- **AND** records a reference for that user
- **AND** the write proceeds

### Requirement: Resolve failures
When auth does not have the user, the identifier is not a UUID, or the user's deletion was applied meanwhile, the write SHALL be a user-not-found failure. When auth cannot be reached, does not answer in time, or answers with a failure, the write SHALL be a user-directory-unavailable failure. On either failure the store application SHALL change nothing.

#### Scenario: A user auth does not have is not found
- **WHEN** a write points at a UUID that no auth user has
- **THEN** the write is a user-not-found failure
- **AND** the store application records no reference

#### Scenario: A malformed identifier is not found
- **WHEN** a write points at `not-a-uuid`
- **THEN** the write is a user-not-found failure
- **AND** auth receives no call

#### Scenario: Auth being down fails the write
- **WHEN** the store application holds no reference to a user, auth cannot be reached, and a write points at that user
- **THEN** the write is a user-directory-unavailable failure
- **AND** the store application records no reference

#### Scenario: A slow auth fails the write
- **WHEN** the store application holds no reference to a user, auth answers after 5 seconds, and a write points at that user
- **THEN** the write is a user-directory-unavailable failure

#### Scenario: A user deleted after the resolve is not found
- **WHEN** a write resolves a user and the store application applies that user's deletion before the write stores its row
- **THEN** the write is a user-not-found failure
- **AND** no row points at that user

### Requirement: Store listener service
The store application SHALL apply user events through an internal listener service, `@pimiento/backend-store-amqp`, separate from the store gRPC service. It SHALL consume the queue `store.users.events` and accept a message only after its change is committed. It SHALL tell the two events apart by their `subject`. Several instances SHALL consume the same queue at once.

#### Scenario: Both events arrive through one queue
- **WHEN** a user is created and then deleted in auth
- **THEN** the listener receives both messages from `store.users.events`
- **AND** the store application ends with no reference to that user

#### Scenario: Two instances apply events once each
- **WHEN** two listener instances run and auth creates ten users
- **THEN** the store application holds a reference to each of the ten users

#### Scenario: A message is accepted after its change
- **WHEN** the listener applies an `auth.users.created` message and the reference is stored
- **THEN** the listener accepts the message

### Requirement: Listener database failures
When the store database cannot be reached while applying a message, the listener SHALL release the message for redelivery and change nothing.

#### Scenario: A database outage keeps the message
- **WHEN** the store database is stopped, the listener receives `auth.users.deleted` for a referenced user, and the database starts again
- **THEN** the listener applies the message after the database returns
- **AND** the store application holds no reference to that user

### Requirement: Unreadable messages
A message whose `subject` is neither `auth.users.created` nor `auth.users.deleted`, or whose body is not a JSON object with exactly `ids`, an array of strings, SHALL be rejected without a change, and the broker SHALL move it to `store.users.events.dead`. An identifier in a valid body that is not a UUID SHALL be skipped. No log line SHALL contain a message body.

#### Scenario: An unknown subject is dead-lettered
- **WHEN** `store.users.events` receives a message with the subject `auth.users.renamed`
- **THEN** the store application changes nothing
- **AND** `store.users.events.dead` holds the message

#### Scenario: A malformed body is dead-lettered
- **WHEN** `store.users.events` receives an `auth.users.created` message whose body is `{"id":"6a920dea-cce7-4360-ab93-1dfe2b7477a2"}`
- **THEN** the store application changes nothing
- **AND** `store.users.events.dead` holds the message

### Requirement: Listener configuration
The listener SHALL read the broker location from `PIMIENTO_AMQP_URL` under the broker configuration rules of the auth service, and the store database from the same variable the store gRPC service reads. An invalid value SHALL stop it at startup with a message that does not contain the value. It SHALL serve Prometheus metrics on its own address from the environment.

#### Scenario: An invalid broker URL stops startup
- **WHEN** `PIMIENTO_AMQP_URL` is `amqp://pimiento:secret@127.0.0.1:5672`
- **THEN** the listener stops at startup
- **AND** the message names `PIMIENTO_AMQP_URL` and does not contain `secret`

### Requirement: Listener graceful stop
On `SIGTERM` or `SIGINT` the listener SHALL stop receiving, wait up to 10 seconds for the messages in progress, and then close the broker connection and the database client. A message not accepted before the connection closes SHALL be redelivered by the broker. A second stop signal during that time SHALL NOT cut the stop short.

#### Scenario: A stop redelivers unfinished messages
- **WHEN** the listener receives `SIGTERM` while a message is in progress and that message does not finish within 10 seconds
- **THEN** the listener exits
- **AND** another listener instance later receives that message

### Requirement: Store queue topology
The broker SHALL hold a durable quorum queue `store.users.events`, bound to `users.events` with the routing keys `auth.users.created` and `auth.users.deleted` only, whose rejected messages are dead-lettered to the durable queue `store.users.events.dead`. The listener SHALL NOT declare queues, bindings, or exchanges. The local broker definitions SHALL hold both queues and the bindings.

#### Scenario: The local broker routes user events to the store queue
- **WHEN** a developer starts the local dev dependencies with the listener stopped and signs up
- **THEN** `store.users.events` holds one `auth.users.created` message
