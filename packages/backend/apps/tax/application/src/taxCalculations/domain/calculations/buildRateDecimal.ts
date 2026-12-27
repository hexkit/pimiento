import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { type Fraction } from '../models/Fraction.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { compareFractions } from './compareFractions.js';
import { roundFraction } from './roundFraction.js';

const MAXIMUM_RATE_DECIMALS: number = 8;

/** The rate with as few decimals as it needs, and eight at most. */
export function buildRateDecimal(rate: Fraction): Decimal {
  for (let decimals: number = 0; decimals < MAXIMUM_RATE_DECIMALS; decimals++) {
    const decimal: Decimal = roundFraction(
      rate,
      decimals,
      TaxRoundingMode.down,
    );

    if (compareFractions(buildFractionFromDecimal(decimal), rate) === 0) {
      return decimal;
    }
  }

  return roundFraction(rate, MAXIMUM_RATE_DECIMALS, TaxRoundingMode.halfUp);
}
