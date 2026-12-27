import { type TaxBracket } from '../../../taxRules/domain/models/TaxBracket.js';
import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { type TaxBracketsRate } from '../../../taxRules/domain/models/TaxBracketsRate.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type LinearFunctionSegment } from '../models/LinearFunctionSegment.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { buildRatePart } from './buildRatePart.js';
import { compareFractions } from './compareFractions.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { multiplyFractions } from './multiplyFractions.js';
import { pickNetAmount } from './pickNetAmount.js';
import { splitNetAmountRange } from './splitNetAmountRange.js';
import { subtractFractions } from './subtractFractions.js';

interface BaseBracket {
  from: Fraction;
  rate: Fraction;
}

/** The base is never below zero, and the first bracket starts there. */
export function buildBracketSegments(
  baseSegment: LinearFunctionSegment,
  taxRate: TaxBracketsRate,
  rateIncludesItself: boolean,
  quantity: Fraction,
): TaxPartsSegment[] {
  const base: LinearFunction = baseSegment.function;
  const brackets: BaseBracket[] = taxRate.brackets.map(
    (bracket: TaxBracket): BaseBracket => ({
      from: multiplyFractions(buildFractionFromDecimal(bracket.from), quantity),
      rate: buildFractionFromDecimal(bracket.rate),
    }),
  );

  function buildSliceParts(reachedBrackets: readonly BaseBracket[]): TaxPart[] {
    return reachedBrackets.map(
      ({ from, rate }: BaseBracket, index: number): TaxPart => {
        const end: LinearFunction =
          index + 1 < reachedBrackets.length
            ? buildConstantFunction(
                reachedBrackets[index + 1]?.from ?? ZERO_FRACTION,
              )
            : base;

        return buildRatePart(
          {
            intercept: subtractFractions(end.intercept, from),
            slope: end.slope,
          },
          rate,
          rateIncludesItself,
        );
      },
    );
  }

  return splitNetAmountRange(
    baseSegment.range,
    base,
    brackets.map(({ from }: BaseBracket): Fraction => from),
  ).map((range: NetAmountRange): TaxPartsSegment => {
    const baseAmount: Fraction = evaluateLinearFunction(
      base,
      pickNetAmount(range),
    );
    const reachedBrackets: BaseBracket[] = brackets.filter(
      ({ from }: BaseBracket): boolean =>
        compareFractions(from, baseAmount) <= 0,
    );

    return {
      parts:
        taxRate.mode === TaxBracketMode.slice
          ? buildSliceParts(reachedBrackets)
          : reachedBrackets
              .slice(-1)
              .map(({ rate }: BaseBracket): TaxPart =>
                buildRatePart(base, rate, rateIncludesItself),
              ),
      range,
    };
  });
}
