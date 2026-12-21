export function readOneOrManyQueryValues(
  value: string | readonly string[] | undefined,
): string[] {
  if (value === undefined) {
    return [];
  }

  return typeof value === 'string' ? [value] : [...value];
}
