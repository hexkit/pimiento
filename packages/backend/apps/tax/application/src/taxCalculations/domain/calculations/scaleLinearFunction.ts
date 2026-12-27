import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { multiplyFractions } from './multiplyFractions.js';

export function scaleLinearFunction(
  { intercept, slope }: LinearFunction,
  factor: Fraction,
): LinearFunction {
  return {
    intercept: multiplyFractions(intercept, factor),
    slope: multiplyFractions(slope, factor),
  };
}
