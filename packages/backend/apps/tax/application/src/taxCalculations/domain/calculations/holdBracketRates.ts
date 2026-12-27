import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxPercentageFormula } from '../../../taxRules/domain/models/TaxPercentageFormula.js';
import { TaxRateType } from '../../../taxRules/domain/models/TaxRateType.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { ONE_FRACTION } from '../data/oneFraction.js';
import { type AppliedTaxRule } from '../models/AppliedTaxRule.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type Fraction } from '../models/Fraction.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxSegment } from '../models/TaxSegment.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { compareFractions } from './compareFractions.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { multiplyFractions } from './multiplyFractions.js';
import { subtractFractions } from './subtractFractions.js';

function findWholeBracketsFormula({
  taxRule: { treatment },
}: AppliedTaxRule): TaxPercentageFormula | null {
  return treatment.type === TaxTreatmentType.taxed &&
    treatment.formula.type === TaxFormulaType.percentage &&
    treatment.formula.rate.type === TaxRateType.brackets &&
    treatment.formula.rate.mode === TaxBracketMode.whole
    ? treatment.formula
    : null;
}

/** The base that the brackets compare, which does not contain the tax. */
function evaluateComparedBase(
  { base }: TaxPart,
  rate: Fraction,
  { rateIncludesItself }: TaxPercentageFormula,
  netAmount: Fraction,
): Fraction {
  const amount: Fraction = evaluateLinearFunction(base, netAmount);

  return rateIncludesItself
    ? multiplyFractions(amount, subtractFractions(ONE_FRACTION, rate))
    : amount;
}

function holdBracketRate(
  applied: AppliedTaxRule,
  segmentBeforeJump: TaxSegment,
  segmentAfterJump: TaxSegment,
): AppliedTaxRule {
  const formula: TaxPercentageFormula | null =
    findWholeBracketsFormula(applied);
  const [partBefore, partAfter]: (TaxPart | undefined)[] = [
    segmentBeforeJump,
    segmentAfterJump,
  ].map(
    ({ partsByTaxId }: TaxSegment): TaxPart | undefined =>
      partsByTaxId.get(applied.tax.id)?.[0],
  );
  const jump: Fraction | null = segmentAfterJump.range.from;

  if (
    formula === null ||
    jump === null ||
    partBefore?.treatment.type !== AppliedTaxTreatmentType.rate ||
    partAfter?.treatment.type !== AppliedTaxTreatmentType.rate
  ) {
    return applied;
  }

  const [rateBefore, rateAfter]: [Fraction, Fraction] = [
    buildFractionFromDecimal(partBefore.treatment.rate),
    buildFractionFromDecimal(partAfter.treatment.rate),
  ];
  const reachesThreshold: boolean =
    compareFractions(rateBefore, rateAfter) !== 0 &&
    compareFractions(
      evaluateComparedBase(partBefore, rateBefore, formula, jump),
      evaluateComparedBase(partAfter, rateAfter, formula, jump),
    ) === 0;

  return reachesThreshold
    ? {
        tax: applied.tax,
        taxRule: {
          ...applied.taxRule,
          treatment: {
            formula: {
              ...formula,
              rate: {
                rate: partAfter.treatment.rate,
                type: TaxRateType.flat,
              },
            },
            type: TaxTreatmentType.taxed,
          },
        },
      }
    : applied;
}

/**
 * The tax rules with the rate after a jump, for the taxes that reach a
 * threshold there. A tax whose base jumps with the rate of another one is left
 * as it is, because holding the other rate can change its base again.
 */
export function holdBracketRates(
  appliedTaxRules: readonly AppliedTaxRule[],
  segmentBeforeJump: TaxSegment,
  segmentAfterJump: TaxSegment,
): AppliedTaxRule[] {
  return appliedTaxRules.map((applied: AppliedTaxRule): AppliedTaxRule =>
    holdBracketRate(applied, segmentBeforeJump, segmentAfterJump),
  );
}
