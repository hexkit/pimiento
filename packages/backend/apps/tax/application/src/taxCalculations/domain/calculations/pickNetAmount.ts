import { ONE_FRACTION } from '../data/oneFraction.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { addFractions } from './addFractions.js';
import { buildFraction } from './buildFraction.js';
import { divideFractions } from './divideFractions.js';
import { subtractFractions } from './subtractFractions.js';

/** Any amount strictly inside the range. */
export function pickNetAmount({ from, to }: NetAmountRange): Fraction {
  if (from !== null && to !== null) {
    return divideFractions(addFractions(from, to), buildFraction(2n));
  }

  if (from !== null) {
    return addFractions(from, ONE_FRACTION);
  }

  return to === null ? ZERO_FRACTION : subtractFractions(to, ONE_FRACTION);
}
