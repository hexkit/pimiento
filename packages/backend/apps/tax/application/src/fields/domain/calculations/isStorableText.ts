export function isStorableText(value: string): boolean {
  return !value.includes('\0');
}
