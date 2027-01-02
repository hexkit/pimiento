import { ISO_3166_2_PARENTS } from '../data/iso3166SubdivisionParents.js';

const PARENT_CODES: ReadonlySet<string> = new Set(ISO_3166_2_PARENTS.values());

/** Whether other subdivisions are inside this one, such as the provinces of ES-PV. */
export function containsIso3166Subdivisions(
  countryCode: string,
  subdivisionCode: string,
): boolean {
  return PARENT_CODES.has(`${countryCode}-${subdivisionCode}`);
}
