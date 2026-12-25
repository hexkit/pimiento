export function readOneOrManyQueryValues<TValue extends string>(
  value: TValue | readonly TValue[] | undefined,
): TValue[] {
  if (value === undefined) {
    return [];
  }

  return typeof value === 'string' ? [value] : [...value];
}
