import { listIso3166SubdivisionLineage } from '@pimiento/backend-iso-3166';

import { buildDecidedTruth } from '../../../truths/domain/calculations/buildDecidedTruth.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxAddressField } from '../models/TaxAddressField.js';

/**
 * An address is in every subdivision around its own. One that names only a
 * subdivision around the one of the area can be in it or not.
 */
export function evaluateProvince(
  areaProvinceCode: string,
  provinceCode: string,
  countryCode: string,
): Truth<TaxAddressField> {
  const isInside: boolean = listIso3166SubdivisionLineage(
    countryCode,
    provinceCode,
  ).includes(areaProvinceCode);
  const isAround: boolean = listIso3166SubdivisionLineage(
    countryCode,
    areaProvinceCode,
  ).includes(provinceCode);

  return !isInside && isAround
    ? { isDecided: false, missing: [TaxAddressField.provinceCode] }
    : buildDecidedTruth(isInside);
}
