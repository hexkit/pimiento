const NULL_CHARACTER: string = '\0';

export function isValidText(value: string, maximumLength: number): boolean {
  return (
    value.trim().length > 0 &&
    !value.includes(NULL_CHARACTER) &&
    Array.from(value).length <= maximumLength
  );
}
