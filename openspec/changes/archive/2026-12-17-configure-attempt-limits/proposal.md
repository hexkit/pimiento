# Proposal

## Why

The auth service hardcodes how many self-service attempts it allows. A deployment cannot tune a limit without a release, and the end-to-end suite had to forward a fake client address per scenario only to stay under limits that a local system does not need.

## What Changes

- Each of the nine self-service limits takes its count from its own optional variable of the auth service. The variable's name carries the counted key and the window, such as `PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR`.
- A set count is an integer from 1 through 1000000. Any other value stops startup, and the error names the variable.
- **BREAKING** An unset or blank count turns that limit off: the attempts are not counted and the attempt store is not used for them. A deployment that relied on the built-in counts must now set them.
- The auth service logs a warning at startup for each limit that is off, naming its variable.
- The windows stay fixed: one hour, or 15 minutes for sign-in.
- The end-to-end suite's forwarding secret becomes optional. With it, each scenario forwards its own client address. Without it, the suite sends no forwarding headers and needs a system whose limits are off.

The auth application owns this change: `@pimiento/backend-auth-application`. The auth gRPC service `@pimiento/backend-auth-grcp` logs the warnings, and the end-to-end suite `@pimiento/backend-e2e` uses it.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `user`: the attempt limit configuration, and the named address scenario under a configured limit.
- `user-http-api`: the attempt limits count only when configured, with their counts taken from configuration.

## Impact

- `@pimiento/backend-auth-application`: the environment schema, `Environment.selfServiceAttemptLimits`, the attempt handler, and the window table that replaces the limit table.
- `@pimiento/backend-auth-grcp`: the startup warnings, the process environment list, `turbo.json`, and `.env.example`.
- `@pimiento/backend-e2e`: the optional forwarding secret.
- Deployments set the nine variables. Local `.env.example` files leave them blank.
