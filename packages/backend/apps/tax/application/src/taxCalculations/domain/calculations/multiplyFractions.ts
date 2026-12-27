import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';

export function multiplyFractions(first: Fraction, second: Fraction): Fraction {
  return buildFraction(
    first.numerator * second.numerator,
    first.denominator * second.denominator,
  );
}
