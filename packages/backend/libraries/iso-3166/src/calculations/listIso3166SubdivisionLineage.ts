import { ISO_3166_2_PARENTS } from '../data/iso3166SubdivisionParents.js';

/**
 * The code and the ones of the subdivisions that contain it, such as M and MD
 * for ES-M. All of them without the prefix of the country.
 */
export function listIso3166SubdivisionLineage(
  countryCode: string,
  subdivisionCode: string,
): string[] {
  const countryPrefix: string = `${countryCode}-`;
  const lineage: string[] = [subdivisionCode];
  let parent: string | undefined = ISO_3166_2_PARENTS.get(
    `${countryPrefix}${subdivisionCode}`,
  );

  while (parent?.startsWith(countryPrefix) === true) {
    lineage.push(parent.slice(countryPrefix.length));
    parent = ISO_3166_2_PARENTS.get(parent);
  }

  return lineage;
}
