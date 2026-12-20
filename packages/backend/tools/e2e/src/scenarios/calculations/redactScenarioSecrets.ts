const REDACTED: string = '[redacted]';
const SECRET_KEYS: ReadonlySet<string> = new Set(['accessToken', 'token']);

export function redactScenarioSecrets(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactScenarioSecrets);
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(
      ([key, entryValue]: [string, unknown]): [string, unknown] => [
        key,
        SECRET_KEYS.has(key) ? REDACTED : redactScenarioSecrets(entryValue),
      ],
    ),
  );
}
