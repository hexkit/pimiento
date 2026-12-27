import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type LinearFunctionSegment } from '../models/LinearFunctionSegment.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { pickNetAmount } from './pickNetAmount.js';
import { splitNetAmountRange } from './splitNetAmountRange.js';

/** The function where it is above zero, and zero where it is not. */
export function clampLinearFunction(
  range: NetAmountRange,
  linearFunction: LinearFunction,
): LinearFunctionSegment[] {
  return splitNetAmountRange(range, linearFunction, [ZERO_FRACTION]).map(
    (segmentRange: NetAmountRange): LinearFunctionSegment => ({
      function:
        evaluateLinearFunction(linearFunction, pickNetAmount(segmentRange))
          .numerator > 0n
          ? linearFunction
          : ZERO_LINEAR_FUNCTION,
      range: segmentRange,
    }),
  );
}
