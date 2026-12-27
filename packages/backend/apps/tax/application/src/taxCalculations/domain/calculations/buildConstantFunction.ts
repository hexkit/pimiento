import { ZERO_FRACTION } from '../data/zeroFraction.js';
import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';

export function buildConstantFunction(value: Fraction): LinearFunction {
  return { intercept: value, slope: ZERO_FRACTION };
}
