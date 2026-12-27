import { type Fraction } from './Fraction.js';

/** The start is included and the end is not. Null is an open end. */
export interface NetAmountRange {
  from: Fraction | null;
  to: Fraction | null;
}
