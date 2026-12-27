import { compareDecimals } from '../../../decimals/domain/calculations/compareDecimals.js';
import { isValidDecimal } from '../../../decimals/domain/calculations/isValidDecimal.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { type TaxNumberRange } from '../models/TaxNumberRange.js';

export function isValidTaxNumberRange(range: TaxNumberRange): boolean {
  if (!isNullOr(range.from, isValidDecimal)) {
    return false;
  }

  if (range.to === null) {
    return range.from !== null;
  }

  return (
    isValidDecimal(range.to) &&
    (range.from === null || compareDecimals(range.from, range.to) < 0)
  );
}
