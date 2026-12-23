export function readRepeatedFilter<TValue>(
  values: readonly TValue[] | undefined,
): readonly TValue[] | undefined {
  return values === undefined || values.length === 0 ? undefined : values;
}
