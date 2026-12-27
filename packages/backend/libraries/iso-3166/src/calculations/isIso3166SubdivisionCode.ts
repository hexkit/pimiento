import { ISO_3166_2_CODES } from '../data/iso3166SubdivisionCodes.js';

export function isIso3166SubdivisionCode(
  countryCode: string,
  subdivisionCode: string,
): boolean {
  return ISO_3166_2_CODES.has(`${countryCode}-${subdivisionCode}`);
}
