import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { buildFraction } from './buildFraction.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { pickNetAmount } from './pickNetAmount.js';
import { scaleLinearFunction } from './scaleLinearFunction.js';
import { splitNetAmountRange } from './splitNetAmountRange.js';
import { sumLinearFunctions } from './sumLinearFunctions.js';

interface CreditedSegment {
  credit: LinearFunction;
  parts: readonly TaxPart[];
  range: NetAmountRange;
}

function creditTaxPart(
  segment: CreditedSegment,
  part: TaxPart,
): CreditedSegment[] {
  const difference: LinearFunction = sumLinearFunctions([
    part.amount,
    scaleLinearFunction(segment.credit, buildFraction(-1n)),
  ]);

  return splitNetAmountRange(segment.range, difference, [ZERO_FRACTION]).map(
    (range: NetAmountRange): CreditedSegment => {
      const isPartLeft: boolean =
        evaluateLinearFunction(difference, pickNetAmount(range)).numerator > 0n;

      return {
        credit: isPartLeft
          ? ZERO_LINEAR_FUNCTION
          : scaleLinearFunction(difference, buildFraction(-1n)),
        parts: [
          ...segment.parts,
          { ...part, amount: isPartLeft ? difference : ZERO_LINEAR_FUNCTION },
        ],
        range,
      };
    },
  );
}

/** Subtracts the credit from each part in turn, never below zero. */
export function creditTaxParts(
  segment: TaxPartsSegment,
  credit: LinearFunction,
): TaxPartsSegment[] {
  return segment.parts
    .reduce<CreditedSegment[]>(
      (segments: CreditedSegment[], part: TaxPart): CreditedSegment[] =>
        segments.flatMap((credited: CreditedSegment): CreditedSegment[] =>
          creditTaxPart(credited, part),
        ),
      [{ credit, parts: [], range: segment.range }],
    )
    .map(({ parts, range }: CreditedSegment): TaxPartsSegment => ({
      parts,
      range,
    }));
}
