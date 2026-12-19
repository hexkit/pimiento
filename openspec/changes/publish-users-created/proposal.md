# Proposal

## Why

Other applications will need to react when a user is created: a store that sets up a profile, a mail campaign, an audit trail. Today the auth application is the only one that knows, and an application never calls another in process. A message broker lets auth announce the fact once, and lets any number of consumers subscribe without auth knowing them.

`@inversifyjs/framework-cqrs` already runs the process buses. Its AMQP 1.0 transport, `@inversifyjs/framework-cqrs-amqp`, carries an event to a broker address instead of an in-process handler, so a publisher keeps sending on the event bus and the transport decides where the event goes. RabbitMQ 4 speaks AMQP 1.0 natively and routes a message sent to `/exchanges/<name>` through that exchange, so a fanout exchange gives every bound queue its own copy.

## What Changes

- The auth application, `@pimiento/backend-auth-application`, announces every user it creates. After a user is stored, with a password or from an ID token, through an admin RPC or self-service sign-up, the system publishes one `users.created` message whose body is the JSON object `{"ids":["<user id>"]}`. `ids` is a list so a later bulk create announces many users in one message.
- `users.created` is a durable RabbitMQ fanout exchange. The auth service publishes to it and nothing else. Consumers bind their own queues to it in their own change. A refused create publishes nothing.
- Publishing never fails the create. The user is stored first, and the RPC succeeds whatever happens to the message. The transport retries a send that certainly did not reach the broker (broker down, `released`, or `modified`) with backoff for up to one minute, so a broker restart or a short outage loses nothing. A send that may have reached the broker is never retried, so consumers get no duplicates. A message the transport gives up on is logged. On `SIGTERM` the service waits up to 10 seconds for pending sends before it closes the connection. A hard kill, or an outage longer than the retry budget, still loses the message. No outbox.
- Add `UsersCreatedEvent` to the auth application, sent on the event bus by an adapter behind a new output port. The AMQP route of that event lives in the auth application adapter layer, because the CQRS framework takes an event's transport from a handler declaration.
- Upgrade `@inversifyjs/framework-cqrs` from `0.0.2` to `0.1.0` in every package, because `@inversifyjs/framework-cqrs-amqp@0.3.0` needs it as a peer. `0.3.0` is the first release with send retries, a send failure hook, and a draining `close()`.
- Add the library `@pimiento/backend-amqp` at `packages/backend/libraries/amqp`. It validates `PIMIENTO_AMQP_URL` and builds the AMQP 1.0 transport provider a service hands to its `CqrsProvider`. Any later publisher or consumer service reuses it.
- The auth gRPC service loads the library, validates `PIMIENTO_AMQP_URL` before it listens, passes the transport to its `CqrsProvider` as a publisher only, and drains and closes the connection when it stops.
- Add a `dev-broker` RabbitMQ container on Alpine (`rabbitmq:4.4.2-management-alpine`) to `packages/backend/tools/docker/compose.yaml`. It loads definitions that create the `pimiento` virtual host, a `pimiento` user, the `users.created` exchange, and a capped `dev.users.created` queue bound to it, so a developer can read published messages in the management UI on `http://127.0.0.1:15672`.
- The architecture docs describe events across processes: an application publishes through an output port, the service owns the transport, routes are declared in the adapter, and delivery is at most once with retries for transient broker failures.

## Capabilities

### New Capabilities

- `user-events`: Announce created users on the `users.created` fanout exchange, with the message body, the delivery guarantee, and the broker configuration.

### Modified Capabilities

- None. User creation keeps every rule and result in `user`. Publishing is added after it and never changes its outcome.

## Impact

- `@pimiento/backend-auth-application`: new event, output port, CQRS adapter, AMQP route handler, fixtures, and bindings in `UserContainerModule`. The create handlers call the new port. New dependency `@inversifyjs/framework-cqrs-amqp` and `@pimiento/backend-amqp`.
- New library `@pimiento/backend-amqp` (`packages/backend/libraries/amqp`): env feature, connection identifier, and transport provider builder, laid out like `@pimiento/backend-mail`. Depends on `@inversifyjs/framework-cqrs-amqp@0.3.0`, which brings `rhea`.
- `@pimiento/backend-auth-grcp` (`packages/backend/services/auth-grcp`): reads `PIMIENTO_AMQP_URL`, builds the transport, drains and closes it on `SIGTERM` and `SIGINT`.
- `@inversifyjs/framework-cqrs` `0.1.0` in `backend-common`, every application, and every gRPC service.
- `packages/backend/tools/docker`: `dev-broker` service and a `rabbitmq/` folder with `rabbitmq.conf` and `definitions.json`.
- Docs: `docs/architecture/backend/cqrs.md`, `hexagonal.md`, `index.md`, `docs/architecture/instances.md`, `docs/setup.md`, and `AGENTS.md`.
- No database table, no migration, no Redis key, no gRPC contract change, and no HTTP route. No consumer: the first consumer adds its own queue, binding, and contract package for the message.
