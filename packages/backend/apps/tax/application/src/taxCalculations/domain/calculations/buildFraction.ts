import { type Fraction } from '../models/Fraction.js';

function getGreatestCommonDivisor(first: bigint, second: bigint): bigint {
  let [divisor, remainder]: [bigint, bigint] = [first, second];

  while (remainder !== 0n) {
    [divisor, remainder] = [remainder, divisor % remainder];
  }

  return divisor < 0n ? -divisor : divisor;
}

export function buildFraction(
  numerator: bigint,
  denominator: bigint = 1n,
): Fraction {
  const divisor: bigint =
    getGreatestCommonDivisor(numerator, denominator) *
    (denominator < 0n ? -1n : 1n);

  return {
    denominator: denominator / divisor,
    numerator: numerator / divisor,
  };
}
