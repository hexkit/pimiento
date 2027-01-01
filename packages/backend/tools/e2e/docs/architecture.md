# Architecture

End-to-end code has its own layout, different from the hexagonal layout of the backend packages. It has no use cases and no ports: it is a client that drives the system and checks what it answers. Its layers go from the language of the business down to the network.

```mermaid
flowchart TD
  features[Features: Gherkin]
  steps[Steps]
  actions[Actions]
  assertions[Assertions]
  world[World]
  drivers[Drivers]
  system[HTTP API, MailDev, and the auth gRPC service]

  features --> steps
  steps --> actions
  steps --> assertions
  actions --> world
  assertions --> world
  world --> drivers
  drivers --> system
```

| Layer | Folder | Holds |
| --- | --- | --- |
| Features | `features/<feature>/*.feature` | Gherkin scenarios in the shopper's words. No paths, status names, or JSON. |
| Steps | `src/<feature>/steps` | Cucumber step definitions and parameter types. A step binds one sentence to one action or one assertion. |
| Actions | `src/<feature>/actions` | One interaction with the system, such as `signInWithPassword`. An action sends requests or reads mail through the world and records what it learns. It does not assert, unless it is a composite precondition such as `signUpVerifiedShopper`. |
| Assertions | `src/<feature>/assertions`, `src/http/assertions` | Reusable checks on recorded responses, with `node:assert/strict`. |
| World | `src/scenarios/world` | `E2eWorld`, the state of one scenario. |
| Drivers | `src/<feature>/drivers` | The only modules that reach the network: `HttpApiDriver`, `MaildevMailboxDriver`, and `AuthUserGrpcDriver`. |

Next to those layers, a feature folder holds `models` (interfaces and type aliases), `calculations` (pure functions), `schemas` (zod and contract validation), `data` (constant operations and mail subjects), `hooks` (Cucumber lifecycle), and `fixtures` (test data for unit tests). Folders are named after their role, so `cucumber.js` loads every `lib/**/steps/*.js` and `lib/**/hooks/*.js` and nothing else.

Features in this package:

- `currencies`: the currencies that prices and price regions use, each with a random code per scenario.
- `env`: the validated environment.
- `fulfillment`: stock locations, fulfillment sets, their service zones, and their geo zones, and shipping profiles with their shipping options.
- `http`: the HTTP API driver, its models, contract validation, and generic HTTP assertions.
- `mail`: the MailDev driver and link token extraction.
- `priceRegions`: the price regions of a store, which give a group of countries its currency.
- `products`: the products of a store, their variants, and the options, categories, tags, and types of the store that classify them.
- `scenarios`: the world, its state stores, scenario isolation, and the Cucumber hooks.
- `stores`: store creation and store managers.
- `taxes`: the tax classes of a store, which say what an item is for tax purposes, and its tax zones, taxes, tax rules, and tax requirements. Tax zones, taxes, and tax requirements share their steps through a `TaxItemKind`.
- `users`: sign-up, email verification, sign-in, sign-out, password reset, user deletion, and the auth gRPC driver that creates admins.

## The world

Cucumber builds a new `E2eWorld` for every scenario, so nothing leaks between scenarios. The world holds:

- `responses`: a `RecordedResponses` store. `world.send(alias, request)` sends a request with the HTTP driver and records the response under its method, path, and alias. A later `Then` reads it with `world.requireResponse(operation, alias)`. Recording the same operation under the same alias again replaces the earlier response, so a `Then` checks the latest one.
- `resources`: a `ScenarioResources` store, typed by `ScenarioResourceMap`. It records what the scenario learned from the system under a kind and an alias: the shopper's generated email, the access token of a sign-in, the token of a mailed link. `require` throws when a step needs something no earlier step recorded, which points at a missing `Given`.
- `clientAddress`: the address the scenario's requests are counted under.

The alias is the actor's name from the Gherkin, such as `"Alice"`. Two actors in one scenario never overwrite each other's responses or resources.

Steps talk to the world, never to a driver. The world keeps its drivers private and exposes `send`, `waitForMail`, `deleteScenarioMails`, `createAdmin`, and `close`. The `After` hook calls `close` to release the scenario's gRPC channel.

When a step fails, an `AfterStep` hook attaches the world as JSON: the client address, every resource, and every recorded response. The failure output shows it under the failed step. `redactScenarioSecrets` replaces every `accessToken` and `token` in it first, so a report never carries a credential, such as an admin's access token or a mailed link token, that still works against the test API.

## Contract

Responses are checked against the HTTP contract, not only typed with it. `requireContractBody(response, 'User')` validates the body against the component schema of `@pimiento/backend-http` with Ajv and its formats, then returns it typed as the contract type. A body that drifts from the OpenAPI document fails the scenario even when every field a step reads is right. `ContractBodyBySchemaName` lists the schemas a step can require; add an entry when a step reads a new one.

Request bodies are typed with the contract types, such as `PasswordCredentials` and `PasswordReset`.

## Mail

The auth service sends mail over SMTP to MailDev in the docker dev dependencies. `MaildevMailboxDriver` reads it through the MailDev web API: `GET /api/email` with the `to.address` and `subject` filters, polled every 100 ms for up to 5 seconds. `extractLinkToken` reads the `token` query parameter of the first link in the plain text body, which is what a shopper's browser would send back. The suite never builds a link or a token itself.

## Admins

The public API never grants a role, so `"Ada" is a verified admin with password "…"` creates the user through the `CreateWithPassword` RPC of the internal auth gRPC service, with the admin and member roles and a deadline, through `AuthUserGrpcDriver` and the client from `@pimiento/backend-auth-user-grpc`. The auth service mails that user a verification link, as it does on sign-up, so the step then follows the link through the HTTP API. `"Ada" signed in as an admin with password "…"` signs in through the HTTP API and checks the admin role. From then on an admin is an actor like any other.

The driver only sets up state. An outcome is always checked through the HTTP API.

## Eventual outcomes

Some outcomes arrive through events, such as a deleted user leaving the managers of every store once the store listener consumes `auth.users.deleted`. A `Then` for one polls the API every 100 ms for up to 5 seconds, as `waitForStoreManagerUserIds`, `waitForCurrencyDeletion`, `waitForProductShippingProfileRemoval`, `waitForProductCategoryTaxClassRemoval`, and `waitForPublishedProducts` do, and fails with the last answer when the deadline passes.

## Isolation

Every scenario must pass however many times the suite runs, in any order, and next to other developers using the same dev dependencies. Three rules make that true:

- **Unique emails.** `buildScenarioEmail` gives every actor an email with a random UUID on the `e2e.pimiento.test` domain. A scenario never reuses an account from another scenario, so the database needs no cleanup.
- **A client address per scenario, when limits are on.** The auth service can limit attempts per client address, such as sign-ups an hour, in Redis. Run from one machine against a system with limits, the suite would hit them after one or two runs. So when `PIMIENTO_E2E_HTTP_FORWARDING_SECRET` is set, the suite acts as a trusted server, as the storefront does: every request names a random client address of the `198.18.0.0/15` benchmark network in `pimiento-client-address` and proves it is trusted with `pimiento-forwarding-secret`. Each scenario gets its own address, and the limits stay in force. When the secret is unset, requests carry neither header, which suits a system whose limits are off, as local development leaves them. The secret never reaches a browser, as [HTTP](../../../../../docs/architecture/backend/http.md#forwarded-client-address) requires.
- **Scenario mailbox.** Mail is filtered by the scenario's own recipients, and an `After` hook deletes the mail sent to them. The suite never empties the whole inbox.

The suite never resets Redis, never truncates a table, and never depends on the order of features.
