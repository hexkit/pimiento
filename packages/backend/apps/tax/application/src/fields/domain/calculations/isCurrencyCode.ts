const CURRENCY_CODE_PATTERN: RegExp = /^[a-z]{1,32}$/;

export function isCurrencyCode(value: string): boolean {
  return CURRENCY_CODE_PATTERN.test(value);
}
