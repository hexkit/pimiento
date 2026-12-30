export function readSearchText(value: string): string | undefined {
  const text: string = value.trim();

  return text === '' ? undefined : text;
}
