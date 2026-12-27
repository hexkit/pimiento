import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { ONE_FRACTION } from '../data/oneFraction.js';
import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';
import { compareFractions } from './compareFractions.js';
import { divideFractions } from './divideFractions.js';
import { multiplyFractions } from './multiplyFractions.js';
import { sumFractions } from './sumFractions.js';

function sortByRemainder(shares: readonly Fraction[]): number[] {
  const remainders: Fraction[] = shares.map((share: Fraction): Fraction =>
    buildFraction(share.numerator % share.denominator, share.denominator),
  );

  return [...remainders.keys()].sort(
    (first: number, second: number): number =>
      compareFractions(
        remainders[second] ?? ZERO_FRACTION,
        remainders[first] ?? ZERO_FRACTION,
      ) || first - second,
  );
}

/**
 * Splits a total in proportion to the weights, by largest remainder. The parts
 * add up to the total. Neither the total nor a weight is below zero.
 */
export function allocateDecimal(
  total: Decimal,
  weights: readonly Fraction[],
): Decimal[] {
  const weightSum: Fraction = sumFractions(weights);

  if (weightSum.numerator === 0n) {
    return weights.length === 0
      ? []
      : allocateDecimal(
          total,
          weights.map((): Fraction => ONE_FRACTION),
        );
  }

  const shares: Fraction[] = weights.map((weight: Fraction): Fraction =>
    divideFractions(
      multiplyFractions(buildFraction(total.value), weight),
      weightSum,
    ),
  );
  const units: bigint[] = shares.map(
    (share: Fraction): bigint => share.numerator / share.denominator,
  );
  const leftUnits: number = Number(
    total.value -
      units.reduce((sum: bigint, value: bigint): bigint => sum + value, 0n),
  );
  const increasedPositions: Set<number> = new Set(
    sortByRemainder(shares).slice(0, leftUnits),
  );

  return units.map((value: bigint, position: number): Decimal => ({
    decimals: total.decimals,
    value: increasedPositions.has(position) ? value + 1n : value,
  }));
}
