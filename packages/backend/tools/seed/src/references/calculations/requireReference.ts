export function requireReference<TValue>(
  valueByKey: ReadonlyMap<string, TValue>,
  key: string,
): TValue {
  const value: TValue | undefined = valueByKey.get(key);

  if (value === undefined) {
    throw new Error(`The seed data names "${key}", which was not seeded`);
  }

  return value;
}
