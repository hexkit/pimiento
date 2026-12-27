import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { sumFractions } from './sumFractions.js';

export function sumLinearFunctions(
  functions: readonly LinearFunction[],
): LinearFunction {
  return {
    intercept: sumFractions(
      functions.map(({ intercept }: LinearFunction): Fraction => intercept),
    ),
    slope: sumFractions(
      functions.map(({ slope }: LinearFunction): Fraction => slope),
    ),
  };
}
