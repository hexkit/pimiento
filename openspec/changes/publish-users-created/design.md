# Design

## Context

See `proposal.md` for why. The requirements are `specs/user-events/spec.md`.

Every service builds one `CqrsProvider` in its container builder (`buildAuthGrpcContainer` for auth) with no extra transport, and binds its buses onto the identifiers in `@pimiento/backend-common`. Every handler today declares `SyncTransportDeclaration`. The event bus is bound but nothing sends on it.

Users are stored by two handlers: `CreateUserWithPasswordCommandHandler` and `CreateUserWithOAuthIdentityCommandHandler`. `UserManagementInputPort` (admin RPCs) and `UserSelfServiceInputPort` (sign-up) both reach them through the command bus, and no other handler inserts a user. Each handler calls `UserPersistenceOutputPort` once, and the insert has committed when that call returns.

`@pimiento/backend-mail` is the reference for a library with infrastructure: an env feature, a container module that binds the client in singleton scope and closes it on deactivation, and an application that reaches it through an output port the service binds.

### What the AMQP transport offers

From the published declarations of `@inversifyjs/framework-cqrs-amqp@0.3.0` (`./v1Dot0` export) and the inversify docs:

- The package speaks AMQP 1.0, not 0-9-1. A route is an address and a connection identifier: `new Amqp1Dot0TransportDeclaration({ address, connectionIdentifier })`. There are no exchanges, routing keys, or queue declarations in its API.
- `new Amqp1Dot0TransportProvider({ connections, handlerErrorOutcome?, listenersEnabled?, logger?, onSendFailure?, sendRetry?, sendTimeout?, serializer? })`, with `close(options?: { drainTimeout?: number }): Promise<void>`. A connection is `{ identifier, connectionOptions: { host, port?, virtualHost?, sasl?, tls?, reconnect?, ... }, listenersEnabled?, senderOptions?, receiverOptions? }`. Reconnect is on by default. `sendTimeout` bounds each attempt's wait for the link, credit, and the peer outcome, and is unset by default. The first attempt is not bounded by the retry options, so `sendTimeout` is what bounds it during an outage.
- `sendRetry` is `{ backoff?, maxAttempts?, maxElapsedTime?, maxPendingRetries?, shouldRetry? }`, one policy per provider for both buses. Without `sendRetry` nothing is retried. With it, the defaults are 10 attempts, exponential backoff with full jitter, at most 10000 sends waiting between attempts, and no time budget. The default `shouldRetry` retries `released`, `modified` without `undeliverable-here`, and `disconnected` or `timeout` failures that are not in doubt. It never retries an in-doubt failure, where an attempt left the process without an outcome, so a default retry cannot duplicate a message.
- A send the transport gives up on is an `Amqp1Dot0SendError` with `reason` (`closed`, `disconnected`, `modified`, `rejected`, `released`, `timeout`, `undeliverable`, or `unknown`), `attempts`, `inDoubt`, and `params`. `onSendFailure({ error, message })` receives every message given up, and the provider logger records the failure.
- `close({ drainTimeout })` waits up to `drainTimeout` milliseconds for sends in progress, retries included, then gives up whatever is pending with reason `closed` and resolves once those `onSendFailure` calls finish.
- The transport learns routes only from handler declarations. `@Event` takes an identifier and nothing else, and `CqrsProvider` takes no publisher-side route. A publisher binds a handler for the event with the AMQP declaration and runs the provider with listeners disabled, so the handler never receives anything and only supplies the route. Without it the event bus logs "No transport provider found for event ...".
- `EventBus.send` returns `void` without waiting for the transport. The transport retries and logs on its own.
- The default `Amqp1Dot0JsonSerializer` writes `JSON.stringify(message)` into one UTF-8 data section.
- `@inversifyjs/framework-cqrs-amqp@0.3.0` peers on `@inversifyjs/framework-cqrs@^0.1.0`. The repository pins `0.0.2`. `CommandHandlerOptions` is identical in both. `0.1.0` replaces the internal `CommandHandlerConfig` with `HandlerConfig`, which no package here imports.

### What RabbitMQ does with AMQP 1.0

RabbitMQ 4 enables AMQP 1.0 on port 5672 without a plugin. With address format v2, a sender attached to `/exchanges/users.created` publishes into that exchange, and a receiver attached to `/queues/<name>` consumes a queue. The exchange must exist: attaching to a missing one fails with `amqp:not-found`. The virtual host comes from the `hostname` field of the AMQP `open` frame as `vhost:<name>`. A message a fanout exchange routes to no queue is settled as `released`.

## Goals / Non-Goals

**Goals:**

- Publish `{"ids":[...]}` to the `users.created` fanout exchange after every user insert, from the auth gRPC service.
- Keep the auth handlers free of AMQP and bus code: they call an output port.
- Keep the broker connection out of the application: the service owns the transport through a reusable library.
- Ride out broker restarts and short outages without losing or duplicating a message.
- Run RabbitMQ on Alpine in the local dev dependencies, with the topology loaded at boot.

**Non-Goals:**

- A consumer, a consumer queue, or a contract package for the message. The first consumer adds them.
- At-least-once delivery: an outbox, retrying in-doubt sends, or deduplication ids.
- Declaring exchanges or queues from code. AMQP 1.0 has no declare frame, and the topology belongs to the broker definitions.
- A bulk create. `ids` is a list so one can be added without changing the message.
- Events for updates, deletions, password changes, or OAuth links.
- A committed test that needs a running broker. CI has no Docker services.

## Decisions

### Publish from the create handlers through an output port

```ts
export const userEventOutputPortIdentifier: ServiceIdentifier<UserEventOutputPort> =
  Symbol.for('auth.UserEventOutputPort');

export interface UserEventOutputPort {
  publishCreated(userIds: readonly string[]): Promise<void>;
}
```

`CreateUserWithPasswordCommandHandler` and `CreateUserWithOAuthIdentityCommandHandler` inject the port and call `publishCreated([command.id])` after `UserPersistenceOutputPort` resolves. A validation failure, a duplicate email, or a persistence failure throws before the call, so a refused create publishes nothing.

Alternatives considered:

- Publish from the input ports. The rules in `cqrs.md` let an input port use the buses, but four input port methods create users across two input ports, and a later one could forget. The two handlers are the only places a user is inserted.
- Send on the event bus from the handlers. `AGENTS.md` forbids a handler sending on a bus, and the port keeps the handler specs free of the CQRS framework.

The port is the application boundary, not a wrapper of the event bus: its adapter could later write to an outbox table instead, without touching the handlers.

### The event and its adapter

| Class | Identifier | Carries |
| --- | --- | --- |
| `UsersCreatedEvent` | `auth.users.created` | `ids: readonly string[]` |

`UsersCreatedEvent` lives in `src/users/application/models`, imports `reflect-metadata`, is decorated with `@Event({ identifier: 'auth.users.created' })`, and takes `ids` as its only constructor parameter, stored as a public readonly property. It has no other own enumerable property, so the default serializer writes exactly `{"ids":[...]}`. It is exported from the package `index.ts`, like the commands.

`UserEventCqrsAdapter` (`src/users/adapter/cqrs/adapters`) implements the port. It injects the event bus through `eventBusIdentifier` and sends `new UsersCreatedEvent([...userIds])`. The event bus never throws and does not wait for the broker, so `publishCreated` resolves as soon as the event is handed over. The adapter is resolved on the first create, after the service binds the buses, the same way the input ports resolve the command bus.

### The AMQP route is a listener-less handler in the auth adapter layer

```ts
@EventHandler({
  event: UsersCreatedEvent,
  transports: [
    new Amqp1Dot0TransportDeclaration({
      address: USERS_CREATED_EXCHANGE_ADDRESS,
      connectionIdentifier: amqpConnectionIdentifier,
    }),
  ],
})
@injectable()
export class UsersCreatedEventAmqpRoute
  implements Amqp1Dot0MessageHandler<UsersCreatedEvent> { ... }
```

`UsersCreatedEventAmqpRoute` lives in `src/users/adapter/amqp/routes`. `USERS_CREATED_EXCHANGE_ADDRESS` is the constant `/exchanges/users.created` next to it. The exchange name is part of the message contract, not an infrastructure address: every environment's broker has an exchange with this name, and the connection URL is what changes per environment. A decorator runs at import time, so the address cannot come from the environment anyway.

The auth service runs the transport with listeners disabled, so neither method is ever called by the framework in auth. `deserialize` returns `undefined` and `handle` resolves with nothing, which, if listeners were ever enabled on this connection by mistake, rejects any delivery instead of acting on it. A consumer never reuses this class: it attaches to its own queue address, not to the exchange.

`UserContainerModule` binds `UserEventCqrsAdapter` to `userEventOutputPortIdentifier` and `UsersCreatedEventAmqpRoute` with `.toSelf().inSingletonScope()`. A process that loads `UserContainerModule` therefore needs an AMQP transport provider with a connection named `amqpConnectionIdentifier`, or `provide` has no transport for the declaration. The auth gRPC service is the only such process.

The auth application depends on `@inversifyjs/framework-cqrs-amqp` for the declaration and the handler type, and on `@pimiento/backend-amqp` for `amqpConnectionIdentifier` only. It imports no transport provider and no connection code.

### A library owns the connection

`@pimiento/backend-amqp` at `packages/backend/libraries/amqp`, scaffolded from `@pimiento/backend-mail`:

```text
src/
  env/            Environment, ProcessEnvironment, schema, builder, EnvironmentService, EnvContainerModule, fixtures
  amqp/
    adapter/inversify/models/amqpConnectionIdentifier.ts
    adapter/inversify/models/amqpTransportProviderIdentifier.ts
    adapter/inversify/modules/AmqpContainerModule.ts
    adapter/rhea/builders/AmqpConnectionOptionsBuilder.ts
  index.ts
```

- `amqpConnectionIdentifier` is `Symbol.for('@pimiento/backend-amqp/connection')`. One process holds one connection to one broker, and every route uses it.
- `amqpTransportProviderIdentifier` is a `ServiceIdentifier<Amqp1Dot0TransportProvider>`, `Symbol.for('@pimiento/backend-amqp/transportProvider')`.
- `AmqpContainerModule` binds `amqpTransportProviderIdentifier` in singleton scope to the provider below, and on deactivation awaits `close({ drainTimeout: DRAIN_TIMEOUT_MILLISECONDS })`. Its constructor takes the `Logger` the service already builds, so failed publishes reach the service log. Listeners stay disabled: this change has no consumer, and the first consumer adds a constructor option.

```ts
const DRAIN_TIMEOUT_MILLISECONDS: number = 10000;
const MAX_ELAPSED_RETRY_MILLISECONDS: number = 60000;
const SEND_TIMEOUT_MILLISECONDS: number = 5000;

new Amqp1Dot0TransportProvider({
  connections: [{ connectionOptions, identifier: amqpConnectionIdentifier }],
  listenersEnabled: false,
  logger,
  onSendFailure: (failure: Amqp1Dot0SendFailure): void => {
    logger.error(sendFailureLogMessage(failure));
  },
  sendRetry: { maxElapsedTime: MAX_ELAPSED_RETRY_MILLISECONDS },
  sendTimeout: SEND_TIMEOUT_MILLISECONDS,
});
```

The retry policy keeps the package defaults (10 attempts, jittered exponential backoff, 10000 pending retries, and the default `shouldRetry`) and adds a one-minute budget. Retrying in-doubt failures stays off: it would trade a rare loss for duplicates every consumer must handle. `sendFailureLogMessage` is a pure function in the library that names the address, the reason, the attempt count, whether the send was in doubt, and the message class name. It does not write the message body: the library publishes any event, and a body may carry personal data. A `users.created` body holds only user IDs, but the library cannot tell.
- `index.ts` exports `EnvContainerModule`, `EnvironmentService`, the `Environment` type, `AmqpContainerModule`, and both identifiers.

The library uses the `@inversifyjs/framework-cqrs-amqp` types directly, without a project interface around the provider.

#### The environment

`.env.example` of the auth gRPC service gains:

```dotenv
PIMIENTO_AMQP_URL=amqp://pimiento:pimiento@127.0.0.1:5672/pimiento
```

`Environment` is `{ url: AmqpUrl }`, where `AmqpUrl` is `{ host, password, port, tls, username, virtualHost }` parsed once by the builder. The zod schema and `parseEnvironment` from `@pimiento/backend-env` validate it, as in the mail library.

| Part | Rule |
| --- | --- |
| scheme | `amqp:` or `amqps:` |
| host | required, a DNS name or an IP literal |
| port | optional; `5672` for `amqp:`, `5671` for `amqps:` |
| username, password | both required, percent-decoded |
| path | one segment, the virtual host, percent-decoded and not empty |
| query, fragment | refused |

An invalid value throws `EnvironmentInvalidError` with the fixed message `PIMIENTO_AMQP_URL is invalid: expected an amqp or amqps URL with a user, a password, a host, and a virtual host`. The URL carries a password, so the message never contains the value, and the parse failure is not passed as the cause.

`AmqpConnectionOptionsBuilder` turns `AmqpUrl` into `Amqp1Dot0ConnectionOptions`: `host`, `port`, `virtualHost: \`vhost:${virtualHost}\``, SASL PLAIN with the username and password, and `tls: {}` for `amqps:`. Reconnect stays at the package default.

### The auth gRPC service wires the transport

`buildAuthGrpcContainer`:

1. Adds `PIMIENTO_AMQP_URL` to `PROCESS_ENVIRONMENT_NAMES`, to both `env` lists in the service's `turbo.json` (the `start` task's and the `start:dev` task's, because `start:dev` runs `start` in strict mode), and to `.env.example`.
2. Loads `new AmqpEnvContainerModule()` and `new AmqpContainerModule(logger)` with the other modules, importing the env module under an alias, as it does for mail and metrics.
3. Resolves `amqpTransportProviderIdentifier` and builds `new CqrsProvider([amqpTransportProvider], { logger: false })`. `provide(container)` registers `UsersCreatedEventAmqpRoute` on the transport and opens the connection.

`startAuthGrpcServer` calls `get()` on the AMQP `EnvironmentService` before it listens, so a bad `PIMIENTO_AMQP_URL` stops the service at startup. It returns a `stop()` that shuts the gRPC server down and then unbinds the container, which closes the transport, the SMTP transporter, and the Redis client through their deactivation hooks. `index.ts` calls `stop()` on `SIGTERM` and `SIGINT`.

A broker that is down at startup does not stop the service: the transport reconnects in the background, and publishes wait and retry until it is back or the budget runs out. Users keep signing up during a broker outage.

This is the target, not the behavior of `framework-cqrs-amqp@0.3.0`: its `initialize` opens the first connection with reconnect disabled and rejects when that fails, and `CqrsProvider.provide` waits for it, so a broker that is down at startup stops the service. An outage after startup behaves as described. The scenario "A stopped broker does not stop startup" stays open until the transport can start without its first connection; the request is filed upstream.

The drain runs after the gRPC server has stopped accepting calls and finished the ones in flight, so every create that committed has already handed its event to the transport. The platform's stop grace period must exceed the gRPC shutdown plus the 10-second drain, or the kill lands mid-drain.

### Delivery is at most once with retries, and the create always wins

The user row is committed before the event exists. The event bus hands it to the transport without waiting, so no failure after that reaches the RPC.

| What happens | Outcome |
| --- | --- |
| Broker restarts or is unreachable for less than about a minute | Sends wait, reconnect, and retry; the message arrives late |
| Broker settles the message `released` (for example a full queue) | Retried |
| An attempt times out after the message left the process | In doubt: not retried, given up and logged |
| No `users.created` exchange, or the broker rejects the message | Not retried, given up and logged |
| Outage longer than the one-minute budget, or more than 10000 sends waiting | Given up and logged |
| `SIGTERM` while sends are pending | Drained for up to 10 seconds, then given up with reason `closed` and logged |
| Process killed hard, or crashed | Pending messages lost, nothing logged |

No path sends a message twice. Consumers do not need to deduplicate, and the message carries no deduplication id.

This is acceptable while nothing consumes the message, and for any consumer that tolerates a rare loss. When a consumer needs every user, a later change replaces `UserEventCqrsAdapter` with an outbox adapter that writes the event in the insert transaction and relays it, without touching the handlers or the message.

The rule in `docs/architecture/instances.md` is about state a rule depends on. A published event is not such state, so publishing does not fail closed: refusing a sign-up because the broker is down would turn a notification into an availability dependency.

### Many instances

Every instance opens its own connection and publishes to the same exchange. A create runs on one instance, so each user is announced once by that instance. The process keeps no state about what it published. Sends waiting for a retry live in that instance's memory. They are not state a rule depends on, as `docs/architecture/instances.md` uses the term: no other instance needs them, and losing them on a hard kill is the accepted loss above.

### Dev broker

`packages/backend/tools/docker/compose.yaml` gains:

```yaml
dev-broker:
  container_name: pimiento-dev-broker
  healthcheck:
    interval: 2s
    retries: 30
    start_period: 10s
    test:
      - CMD
      - rabbitmq-diagnostics
      - -q
      - check_port_connectivity
    timeout: 5s
  image: rabbitmq:4.4.2-management-alpine
  ports:
    - "127.0.0.1:5672:5672"
    - "127.0.0.1:15672:15672"
  volumes:
    - ./rabbitmq/rabbitmq.conf:/etc/rabbitmq/conf.d/20-pimiento.conf:ro
    - ./rabbitmq/definitions.json:/etc/rabbitmq/definitions.json:ro
```

`rabbitmq/rabbitmq.conf` sets `load_definitions = /etc/rabbitmq/definitions.json` and `loopback_users = none`. When definitions load at boot RabbitMQ creates no default user, so `definitions.json` holds everything:

- vhosts `/` and `pimiento`;
- user `pimiento` with the `password_hash` of `pimiento` from `rabbitmqctl hash_password`, no tags, and full permissions on `pimiento`: the services connect as this user;
- user `guest` with the `password_hash` of `guest`, tag `administrator`, and full permissions on `/` and `pimiento`: the well-known admin for the management UI. `rabbitmq.conf` sets `loopback_users = none` so `guest` can log in through the published port. The broker only runs in local development, so a well-known admin is acceptable;
- exchange `users.created`, type `fanout`, durable, not auto-delete;
- queue `dev.users.created`, classic, durable, with `x-max-length: 1000` and `x-overflow: drop-head`, bound to `users.created`.

The dev queue is for local inspection only: it gives every published message a destination, so the management UI shows it and the broker does not settle it as `released`. No volume: the broker starts empty each time, and the definitions recreate the topology. Production brokers get the exchange from their own definitions; the auth service expects it to exist.

### Upgrade the CQRS framework

Bump `@inversifyjs/framework-cqrs` to `0.1.0` in `backend-common`, the four applications, and the four gRPC services in one task, then run every package's specs. The handler and decorator API the repository uses is unchanged between the two versions; the upgrade is required by the AMQP package peer range.

### Docs

- `docs/architecture/backend/cqrs.md` gains "Events across processes": an application announces a fact through an output port, its adapter sends an `@Event` class on the event bus, the AMQP route is a listener-less `@EventHandler` in the adapter layer, the service passes the transport from `@pimiento/backend-amqp` to `CqrsProvider`, and delivery is at most once with retries for sends that certainly did not reach the broker.
- `docs/architecture/backend/hexagonal.md` lists the broker as an outward call behind an output port.
- `docs/architecture/backend/index.md` adds `@pimiento/backend-amqp` to the libraries.
- `docs/architecture/instances.md` says a published event, and a send waiting for a retry, are not shared state and do not fail closed.
- `docs/setup.md` mentions the broker, its ports, and the management UI login.
- `AGENTS.md` names the library, the `users.created` exchange, and the rule that topology lives in broker definitions.

## Risks / Trade-offs

- [Lost messages] An outage past the retry budget, an in-doubt timeout, or a hard kill drops the announcement, and a hard kill leaves no log line. → Accepted until a consumer needs completeness; the outbox replaces the adapter then.
- [Memory during an outage] Up to 10000 events wait in each instance between attempts. → Each is a few hundred bytes, and the one-minute budget empties the backlog.
- [Unverified transport details] The docs do not say whether `provide` waits for the connection, what happens to a send when 10000 retries are already pending, or whether an attempt to a missing exchange reports `rejected` or another reason. → Task 7.3 checks them against a real broker before the change is done, together with the body bytes, the `vhost:` hostname, startup with the broker down, and a restart during publishing.
- [A dummy handler] `UsersCreatedEventAmqpRoute` exists only to declare a route, because the framework has no publisher-side declaration. → It is named a route, lives in the adapter layer, does nothing, and the docs explain why.
- [Topology drift] The exchange is created by broker definitions, not by code, so an environment without it logs `amqp:not-found` on every create. → The dev definitions are the reference, and setup docs name the exchange.
- [Framework upgrade] Moving every package to `framework-cqrs@0.1.0` touches services that do not publish. → One task, verified by the full unit suite and `pnpm run build`.
