/** The contract promises the value, so its absence is a fault of the service. */
export function requireAnswered<TValue>(
  value: TValue | undefined,
  name: string,
): TValue {
  if (value === undefined) {
    throw new Error(`The tax service answered without ${name}`);
  }

  return value;
}
