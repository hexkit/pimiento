export function isOAuthProviderKeys(
  value: unknown,
): value is readonly Record<string, unknown>[] {
  return (
    Array.isArray(value) &&
    value.every(
      (key: unknown): boolean =>
        typeof key === 'object' && key !== null && !Array.isArray(key),
    )
  );
}
