# Agents

`@pimiento/backend-e2e` is the end-to-end suite of the backend, written with Cucumber. It treats the public HTTP API (`@pimiento/backend-http-service`) as the whole system: scenarios send HTTP requests and read the MailDev inbox of the docker dev dependencies, nothing else.

Read these before changing the suite:

- [End-to-end tests](docs/index.md): what the suite covers, and how to run it.
- [Architecture](docs/architecture.md): features, steps, actions, assertions, the world, drivers, and scenario isolation.
- [Writing scenarios](docs/writing-scenarios.md): Gherkin style, step kinds, and how to add operations, resources, and drivers.
- The repository [unit testing](../../../../docs/testing/unit-testing.md) and [fixtures](../../../../docs/testing/fixtures.md) docs, for the support code.

## Layout

- `features/<feature>/*.feature`: Gherkin, in the shopper's words. No paths, headers, or JSON.
- `src/<feature>/steps`: step definitions. One sentence calls one action or one assertion.
- `src/<feature>/actions`: interactions with the system through `E2eWorld`, one exported function per module.
- `src/<feature>/assertions`: reusable checks on recorded responses.
- `src/scenarios/world/E2eWorld.ts`: the per-scenario state. `send` records responses by operation and alias; `resources` records what the scenario learned by kind and alias.
- `src/<feature>/drivers`: the only modules that reach the network.
- `cucumber.js` loads `lib/**/steps/*.js` and `lib/**/hooks/*.js` from the build. Keep Cucumber registrations in those folders, and nothing else there.

## Rules

- The HTTP API is the system under test. Never call a gRPC service, a database, or Redis to set up or check a scenario. The one exception is `AuthUserGrpcDriver`, which creates admin users through the internal auth gRPC service in a `Given`, because the public API never creates one. It never checks an outcome, and it calls no RPC other than `CreateWithPassword` with the admin and member roles.
- Never import an application package or a service package. Import contract types from `@pimiento/backend-http`, and read response bodies with `requireContractBody`, which validates them against the OpenAPI document. Never cast a body.
- `Given` acts and asserts that the precondition holds. `When` acts and records, without asserting. `Then` asserts on recorded responses.
- Steps talk to the world, never to a driver.
- Every scenario is isolated: every actor gets a unique email from `buildScenarioEmail`, every scenario gets its own client address when forwarding is configured, and the `After` hook deletes only that scenario's mail. Never reset a shared store, never depend on another scenario, and never wait a fixed time.
- With a forwarding secret configured, requests carry `pimiento-client-address` and `pimiento-forwarding-secret`, so attempt limits count each scenario apart. Without one, they carry neither, and the suite needs a system whose attempt limits are off. Keep the forwarding secret in `.env`, never in code.
- Every variable is validated by the zod schema in `src/env` and read with `readEnvironment()`. Never read `process.env` elsewhere.
- Support code (drivers, calculations, schemas, stores) has colocated `*.spec.ts` files that follow the unit testing doc. Steps, hooks, and the world are exercised by the suite and have no unit tests.
- Backend import rules apply: local ESM imports end in `.js`, and domain-like models are interfaces and type aliases.

## Checks

From the repository root:

```bash
pnpm run lint
pnpm run test:uncommitted
```

With the system running (`pnpm start:dev`) and `.env` set:

```bash
pnpm test:e2e
```
