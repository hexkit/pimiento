import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { compareFractions } from './compareFractions.js';
import { divideFractions } from './divideFractions.js';
import { isInNetAmountRange } from './isInNetAmountRange.js';
import { subtractFractions } from './subtractFractions.js';

/** Cuts the range where the function reaches each threshold. */
export function splitNetAmountRange(
  range: NetAmountRange,
  { intercept, slope }: LinearFunction,
  thresholds: readonly Fraction[],
): NetAmountRange[] {
  if (slope.numerator === 0n) {
    return [range];
  }

  const cuts: Fraction[] = thresholds
    .map((threshold: Fraction): Fraction =>
      divideFractions(subtractFractions(threshold, intercept), slope),
    )
    .filter(
      (cut: Fraction): boolean =>
        isInNetAmountRange(range, cut) &&
        (range.from === null || compareFractions(range.from, cut) < 0),
    )
    .sort(compareFractions);
  const starts: (Fraction | null)[] = [range.from, ...cuts];

  return starts.map((from: Fraction | null, index: number): NetAmountRange => ({
    from,
    to: cuts[index] ?? range.to,
  }));
}
