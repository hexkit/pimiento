import { type TaxPercentageFormula } from '../../../taxRules/domain/models/TaxPercentageFormula.js';
import { TaxRateType } from '../../../taxRules/domain/models/TaxRateType.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type LinearFunctionSegment } from '../models/LinearFunctionSegment.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { assertOrderCurrency } from './assertOrderCurrency.js';
import { buildBracketSegments } from './buildBracketSegments.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { buildRatePart } from './buildRatePart.js';
import { clampLinearFunction } from './clampLinearFunction.js';
import { getLineNumber } from './getLineNumber.js';
import { scaleLinearFunction } from './scaleLinearFunction.js';
import { subtractFractions } from './subtractFractions.js';

export function buildPercentageSegments(
  formula: TaxPercentageFormula,
  range: NetAmountRange,
  base: LinearFunction,
  line: TaxLine,
  context: TaxCalculationContext,
): TaxPartsSegment[] {
  const { rate, rateIncludesItself }: TaxPercentageFormula = formula;
  const deduction: Fraction =
    formula.deductionAttributeKey === null
      ? ZERO_FRACTION
      : getLineNumber(formula.deductionAttributeKey, line);
  const deductedBase: LinearFunction = {
    intercept: subtractFractions(base.intercept, deduction),
    slope: base.slope,
  };

  if (rate.type === TaxRateType.brackets) {
    assertOrderCurrency(rate.currencyCode, context);
  }

  return clampLinearFunction(
    range,
    formula.baseMultiplier === null
      ? deductedBase
      : scaleLinearFunction(
          deductedBase,
          buildFractionFromDecimal(formula.baseMultiplier),
        ),
  ).flatMap((baseSegment: LinearFunctionSegment): TaxPartsSegment[] =>
    rate.type === TaxRateType.brackets
      ? buildBracketSegments(
          baseSegment,
          rate,
          rateIncludesItself,
          line.quantity,
        )
      : [
          {
            parts: [
              buildRatePart(
                baseSegment.function,
                buildFractionFromDecimal(rate.rate),
                rateIncludesItself,
              ),
            ],
            range: baseSegment.range,
          },
        ],
  );
}
