import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { addFractions } from './addFractions.js';
import { multiplyFractions } from './multiplyFractions.js';

export function evaluateLinearFunction(
  { intercept, slope }: LinearFunction,
  netAmount: Fraction,
): Fraction {
  return addFractions(multiplyFractions(slope, netAmount), intercept);
}
