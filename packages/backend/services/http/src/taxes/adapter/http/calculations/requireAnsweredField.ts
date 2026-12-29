export function requireAnsweredField<TValue>(
  value: TValue | undefined,
  fieldDescription: string,
): TValue {
  if (value === undefined) {
    throw new Error(`The tax service answered without ${fieldDescription}`);
  }

  return value;
}
