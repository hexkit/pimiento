import { type Fraction } from '../models/Fraction.js';

export function compareFractions(first: Fraction, second: Fraction): number {
  const difference: bigint =
    first.numerator * second.denominator - second.numerator * first.denominator;

  if (difference === 0n) {
    return 0;
  }

  return difference < 0n ? -1 : 1;
}
