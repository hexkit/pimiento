const SEPARATORS_PATTERN: RegExp = /[\s-]/g;

/** The same text for a postal code, whatever its case, spaces and hyphens. */
export function normalizePostalCode(postalCode: string): string {
  return postalCode.replaceAll(SEPARATORS_PATTERN, '').toUpperCase();
}
