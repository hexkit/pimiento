import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { addFractions } from './addFractions.js';

export function sumFractions(fractions: readonly Fraction[]): Fraction {
  return fractions.reduce(addFractions, ZERO_FRACTION);
}
