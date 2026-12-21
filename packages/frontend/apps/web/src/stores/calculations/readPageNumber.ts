const FIRST_PAGE: number = 1;
const NATURAL_NUMBER_PATTERN: RegExp = /^[1-9]\d{0,8}$/;

export function readPageNumber(value: string | string[] | undefined): number {
  return typeof value === 'string' && NATURAL_NUMBER_PATTERN.test(value)
    ? Number(value)
    : FIRST_PAGE;
}
