import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { type TaxNumberRange } from '../../../taxConditions/domain/models/TaxNumberRange.js';
import { type Fraction } from '../models/Fraction.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { compareFractions } from './compareFractions.js';

export function isInTaxNumberRange(
  range: TaxNumberRange,
  value: Fraction,
): boolean {
  return (
    isNullOr(
      range.from,
      (from: Decimal): boolean =>
        compareFractions(buildFractionFromDecimal(from), value) <= 0,
    ) &&
    isNullOr(
      range.to,
      (to: Decimal): boolean =>
        compareFractions(value, buildFractionFromDecimal(to)) < 0,
    )
  );
}
