# Writing scenarios

## Gherkin

A feature file describes one capability, in the shopper's words. Its description says the rule in two or three sentences. Its scenarios are the examples of that rule.

- Name actors with quoted names, such as `"Alice"`. The name is the alias of everything the scenario records for that actor.
- Write passwords and other values the shopper types in the scenario, so a reader sees them.
- Never write paths, methods, headers, or JSON. A problem is named by its status and its stable code: `Then the sign-in of "Alice" is refused with 403 "email-not-verified"`.
- Use a `Background` for a precondition every scenario of the feature shares.
- `Given "Bob" has no account` needs a name the scenario has not used yet. It fails on a name an earlier step recorded, because that actor may already have an account.

## Step kinds

Each keyword has one job:

- **`Given`** puts the system in a state, through the API, and asserts that it got there. `Given "Alice" signed up with password "…"` signs up, checks the 201, and waits for the verification mail. A failing `Given` means the scenario never reached what it tests.
- **`When`** performs one action and records the response. It never asserts, so a `Then` can check a refusal.
- **`Then`** asserts on a recorded response. A `Then` sends a request only to observe a state, such as `Then the access token of "Alice" no longer authenticates`.

A `Given` and a `When` for the same action share one action function. Use the past tense for the `Given` and the present tense for the `When`: `"Alice" signed in with password …` and `"Alice" signs in with password …`.

## Adding a scenario

1. Write the scenario in `features/<feature>/<capability>.feature`.
2. Run `pnpm test:e2e`. Cucumber lists each undefined step with a snippet.
3. Reuse a step if its sentence fits. Otherwise add the step to `src/<feature>/steps/<capability>Steps.ts`.
4. Put the interaction in an action under `src/<feature>/actions`, one exported function per module, and the check in an assertion when more than one step needs it.
5. Read bodies with `requireContractBody`, never with a cast.

## Adding an operation

1. Add its `HttpOperation` constant to `src/<feature>/data/<feature>HttpOperations.ts`. A path with parameters keeps them as `{name}`, such as `/v1/users/{userId}`, and the action passes `pathParameters`. Responses are recorded under the template, so a `Then` names the operation, not the identifier.
2. If a generic step names it, add its phrase to the operation map of its feature, such as `userHttpOperationByName` or `storeHttpOperationByName`. Both feed the `{operation}` parameter type.
3. Add the component schemas a step reads to `ContractBodyBySchemaName`.

## Adding a resource

When a scenario learns something a later step needs, such as an identifier the API returned, add an interface under `src/<feature>/models` and a kind to `ScenarioResourceMap`. Record it in the action that learns it. Read it with `world.resources.require(kind, alias)`.

## Adding a driver

A driver is the only module that may call `fetch` or another client. It takes its options from the environment through the world, has a colocated spec with the network mocked, and is reached only through a world method. `AuthUserGrpcDriver` is the one driver that reaches past the HTTP API: it creates admins, the only state the public API cannot create, and only `Given` steps use it. A scenario that needs an admin starts from `"Ada" is a verified admin with password "…"` and `"Ada" signed in as an admin with password "…"`, which checks the admin role where the shopper step checks the member role.

## Rules

- Never share state between scenarios, and never depend on another scenario or on what is already in a database.
- Never read a database, Redis, or a gRPC service to check an outcome. Check it through the API or the inbox, as a client would.
- Never wait a fixed time. Poll for an outcome with a deadline, as `waitForMail` and `waitForStoreManagerUserIds` do.
- Never empty a shared store, such as the whole MailDev inbox. Clean up only what the scenario created.
