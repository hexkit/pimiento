export function isNullOr<TValue>(
  value: TValue | null,
  isValid: (value: TValue) => boolean,
): boolean {
  return value === null || isValid(value);
}
