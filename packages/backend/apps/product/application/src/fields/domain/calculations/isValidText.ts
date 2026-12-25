export function isValidText(value: string, maximumLength: number): boolean {
  return (
    value.trim().length > 0 &&
    !value.includes('\0') &&
    Array.from(value).length <= maximumLength
  );
}
