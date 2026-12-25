const DIACRITICS_PATTERN: RegExp = /\p{Mark}/gu;
const EDGE_HYPHENS_PATTERN: RegExp = /^-+|-+$/g;
const MAXIMUM_HANDLE_LENGTH: number = 255;
const NOT_HANDLE_CHARACTERS_PATTERN: RegExp = /[^a-z0-9]+/g;

export function buildHandle(text: string): string {
  return text
    .normalize('NFKD')
    .replace(DIACRITICS_PATTERN, '')
    .toLowerCase()
    .replace(NOT_HANDLE_CHARACTERS_PATTERN, '-')
    .slice(0, MAXIMUM_HANDLE_LENGTH)
    .replace(EDGE_HYPHENS_PATTERN, '');
}
