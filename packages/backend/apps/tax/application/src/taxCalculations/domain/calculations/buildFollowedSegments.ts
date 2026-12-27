import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type FollowedTaxRate } from '../models/FollowedTaxRate.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type LinearFunctionSegment } from '../models/LinearFunctionSegment.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { type TaxPart } from '../models/TaxPart.js';
import { type TaxPartsSegment } from '../models/TaxPartsSegment.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { buildRatePart } from './buildRatePart.js';
import { clampLinearFunction } from './clampLinearFunction.js';
import { multiplyFractions } from './multiplyFractions.js';
import { scaleLinearFunction } from './scaleLinearFunction.js';
import { serializeValue } from './serializeValue.js';
import { sumLinearFunctions } from './sumLinearFunctions.js';

function buildFollowedPart(
  { baseMultiplier, rateIncludesItself, share, treatment }: FollowedTaxRate,
  base: LinearFunction,
): TaxPart {
  const sharedBase: LinearFunction = scaleLinearFunction(
    base,
    multiplyFractions(share, baseMultiplier),
  );

  return treatment.type === AppliedTaxTreatmentType.rate
    ? buildRatePart(
        sharedBase,
        buildFractionFromDecimal(treatment.rate),
        rateIncludesItself,
      )
    : { amount: ZERO_LINEAR_FUNCTION, base: sharedBase, treatment };
}

/** Items with the same treatment share one part. */
export function buildFollowedSegments(
  followedTaxRates: readonly FollowedTaxRate[],
  range: NetAmountRange,
  base: LinearFunction,
): TaxPartsSegment[] {
  return clampLinearFunction(range, base).map(
    (baseSegment: LinearFunctionSegment): TaxPartsSegment => {
      const partByTreatment: Map<string, TaxPart> = new Map();

      for (const followedTaxRate of followedTaxRates) {
        const part: TaxPart = buildFollowedPart(
          followedTaxRate,
          baseSegment.function,
        );
        const key: string = serializeValue(part.treatment);
        const samePart: TaxPart | undefined = partByTreatment.get(key);

        partByTreatment.set(
          key,
          samePart === undefined
            ? part
            : {
                amount: sumLinearFunctions([samePart.amount, part.amount]),
                base: sumLinearFunctions([samePart.base, part.base]),
                treatment: part.treatment,
              },
        );
      }

      return {
        parts: [...partByTreatment.values()],
        range: baseSegment.range,
      };
    },
  );
}
