import { ONE_FRACTION } from '../data/oneFraction.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type TaxPart } from '../models/TaxPart.js';
import { buildRateDecimal } from './buildRateDecimal.js';
import { divideFractions } from './divideFractions.js';
import { scaleLinearFunction } from './scaleLinearFunction.js';
import { subtractFractions } from './subtractFractions.js';

/** A base without the tax grows until the rate of the result is the tax. */
export function buildRatePart(
  base: LinearFunction,
  rate: Fraction,
  rateIncludesItself: boolean,
): TaxPart {
  const taxedBase: LinearFunction = rateIncludesItself
    ? scaleLinearFunction(
        base,
        divideFractions(ONE_FRACTION, subtractFractions(ONE_FRACTION, rate)),
      )
    : base;

  return {
    amount: scaleLinearFunction(taxedBase, rate),
    base: taxedBase,
    treatment: {
      rate: buildRateDecimal(rate),
      type: AppliedTaxTreatmentType.rate,
    },
  };
}
