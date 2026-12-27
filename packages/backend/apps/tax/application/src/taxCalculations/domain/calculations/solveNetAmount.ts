import { NET_AMOUNT_FUNCTION } from '../data/netAmountFunction.js';
import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountSolution } from '../models/NetAmountSolution.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxSegment } from '../models/TaxSegment.js';
import { compareFractions } from './compareFractions.js';
import { divideFractions } from './divideFractions.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { isInNetAmountRange } from './isInNetAmountRange.js';
import { subtractFractions } from './subtractFractions.js';
import { sumLinearFunctions } from './sumLinearFunctions.js';

type Solution = Omit<NetAmountSolution, 'isExact'>;

function sumParts(
  segment: TaxSegment,
  includedTaxIds: readonly string[],
): LinearFunction {
  return sumLinearFunctions(
    includedTaxIds.flatMap((taxId: string): LinearFunction[] =>
      (segment.partsByTaxId.get(taxId) ?? []).map(
        ({ amount }: TaxPart): LinearFunction => amount,
      ),
    ),
  );
}

function findSegment(
  segments: readonly TaxSegment[],
  netAmount: Fraction,
): TaxSegment {
  return (
    segments.find(({ range }: TaxSegment): boolean =>
      isInNetAmountRange(range, netAmount),
    ) ?? { partsByTaxId: new Map(), range: { from: null, to: null } }
  );
}

/**
 * Finds the net amount that gives the amount of the line once its included
 * taxes are added. When a rate jumps over that amount, the segment after the
 * jump is used, and no net amount is exact.
 */
export function solveNetAmount(
  amount: Fraction,
  segments: readonly TaxSegment[],
  includedTaxIds: readonly string[],
): NetAmountSolution {
  if (includedTaxIds.length === 0) {
    return {
      isExact: true,
      netAmount: amount,
      segment: findSegment(segments, amount),
    };
  }

  const solutions: Solution[] = segments.flatMap(
    (segment: TaxSegment): Solution[] => {
      const { intercept, slope }: LinearFunction = sumLinearFunctions([
        NET_AMOUNT_FUNCTION,
        sumParts(segment, includedTaxIds),
      ]);

      return slope.numerator > 0n
        ? [
            {
              netAmount: divideFractions(
                subtractFractions(amount, intercept),
                slope,
              ),
              segment,
            },
          ]
        : [];
    },
  );
  const exactSolution: Solution | undefined = solutions.find(
    ({ netAmount, segment }: Solution): boolean =>
      isInNetAmountRange(segment.range, netAmount),
  );

  if (exactSolution !== undefined) {
    return { ...exactSolution, isExact: true };
  }

  const solutionAfterJump: Solution | undefined = solutions.find(
    ({ netAmount, segment }: Solution): boolean =>
      segment.range.from !== null &&
      compareFractions(netAmount, segment.range.from) < 0,
  );

  if (solutionAfterJump !== undefined) {
    return { ...solutionAfterJump, isExact: false };
  }

  const segment: TaxSegment = findSegment(segments, amount);

  return {
    isExact: false,
    netAmount: subtractFractions(
      amount,
      evaluateLinearFunction(sumParts(segment, includedTaxIds), amount),
    ),
    segment,
  };
}
