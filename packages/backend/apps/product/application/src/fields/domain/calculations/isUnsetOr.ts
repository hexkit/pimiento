export function isUnsetOr<TValue>(
  value: TValue | null | undefined,
  isValid: (value: TValue) => boolean,
): boolean {
  return value === null || value === undefined || isValid(value);
}
