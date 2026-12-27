export function groupBy<TValue>(
  values: readonly TValue[],
  buildKey: (value: TValue) => string,
): TValue[][] {
  const groups: Map<string, TValue[]> = new Map();

  for (const value of values) {
    const key: string = buildKey(value);
    const group: TValue[] | undefined = groups.get(key);

    if (group === undefined) {
      groups.set(key, [value]);
    } else {
      group.push(value);
    }
  }

  return [...groups.values()];
}
