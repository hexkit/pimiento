const LIKE_ESCAPE_CHARACTER: string = '\\';
const LIKE_SPECIAL_CHARACTERS_PATTERN: RegExp = /[\\%_]/g;

export function escapeLikePattern(value: string): string {
  return value.replaceAll(
    LIKE_SPECIAL_CHARACTERS_PATTERN,
    (character: string): string => `${LIKE_ESCAPE_CHARACTER}${character}`,
  );
}
