import { type Fraction } from '../models/Fraction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { compareFractions } from './compareFractions.js';

export function isInNetAmountRange(
  { from, to }: NetAmountRange,
  netAmount: Fraction,
): boolean {
  return (
    (from === null || compareFractions(from, netAmount) <= 0) &&
    (to === null || compareFractions(netAmount, to) < 0)
  );
}
