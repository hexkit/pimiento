import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';

export function subtractFractions(first: Fraction, second: Fraction): Fraction {
  return buildFraction(
    first.numerator * second.denominator - second.numerator * first.denominator,
    first.denominator * second.denominator,
  );
}
