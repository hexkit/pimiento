import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';

export function divideFractions(first: Fraction, second: Fraction): Fraction {
  return buildFraction(
    first.numerator * second.denominator,
    first.denominator * second.numerator,
  );
}
