# Integration testing

An integration test checks what a mock cannot, such as a unique constraint or two writes racing. It runs an adapter against the real service, and its module is named `*.int.spec.ts`, next to the source.

## Running the suites

Start the services the tests use, and migrate the databases:

```bash
pnpm --filter @pimiento/backend-docker run start:integration
```

Then run the tests:

```bash
pnpm run test:integration
```

`pnpm run test` and `pnpm run test:uncommitted` include them too, and so does the pre-commit hook, which runs `test:uncommitted`. `pnpm run test:unit` leaves them out.

The `vitest.config.js` of each application loads the `.env` of its package, which holds the database URL, and the Elasticsearch URL for the product application. The `vitest.config.ts` of the storefront loads its `.env` for the Redis URL.

`pnpm stop:dev` stops the services and keeps their data.

## Never skip a test

A test is never skipped: no `skip`, `skipIf`, `runIf`, or `todo`, and no early return when something is missing. Without its database, or without the variable that names it, an integration test fails. A skipped test looks like a passing run and checks nothing.

## Adding a suite

- Create data with random identifiers, and never reset a table: suites share the database of their application, and it may be a developer's.
- Read the variables with `parseEnvironment`, so a missing one fails with its name. Load the `.env` in `vitest.config.js` with `import 'dotenv/config';` when the package does not do it yet.
- A suite that needs another service, such as Redis, adds it to the `start:integration` script of `packages/backend/tools/docker`. CI runs that script, so the workflow does not change.
