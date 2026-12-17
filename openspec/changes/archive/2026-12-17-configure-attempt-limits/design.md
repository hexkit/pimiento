# Design

## Count from configuration, window in code

A limit is a count over a window. Only the count varies between deployments. The window is part of what the limit means, so it stays in `SelfServiceAttemptService.windowMsOf` and appears in the variable's name. Changing a window is a code change and a rename, never a silent reinterpretation of an existing value.

The auth application's `env` feature reads the nine variables into `Environment.selfServiceAttemptLimits`, a record from `SelfServiceAttemptAction` to a count or `undefined`. `selfServiceAttemptLimitVariableNames` maps each action to its variable, so the warning and the process environment list share one table.

## Unset means off

Options considered:

- **Built-in defaults when unset.** Rejected: the count would live in two places, and an operator could not tell from the configuration what applies.
- **Unset refuses to start.** Rejected: local development and the end-to-end suite want no limits, and would have to set nine arbitrary numbers.
- **Unset turns the limit off, with a warning.** Chosen. The configuration says what applies, and the startup log shows every limit that is off.

`ConsumeSelfServiceAttemptCommandHandler` reads the count for the command's action. With none, it returns before it calls the attempt store, so a Redis outage cannot refuse an operation that has no limit. With one, it consumes as before and fails closed when the store is down.

## Startup warning

`startAuthGrpcServer` reads the environment before it listens and logs one warning per action without a count: `<variable> is not set: <action> attempts are not limited`. The warning goes through the service's logger, so it reaches the same sink as other startup output.

## End-to-end forwarding

`PIMIENTO_E2E_HTTP_FORWARDING_SECRET` is optional. `buildScenarioHttpApiForwarding` returns a random `198.18.0.0/15` address with the secret when one is set, and `undefined` otherwise. `HttpApiDriver` sends both forwarding headers or neither. The world never dumps the secret.
