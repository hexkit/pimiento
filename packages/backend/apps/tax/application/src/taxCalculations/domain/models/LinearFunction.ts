import { type Fraction } from './Fraction.js';

/** An amount as a straight line over the net amount of a line. */
export interface LinearFunction {
  intercept: Fraction;
  slope: Fraction;
}
