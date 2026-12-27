import { type Fraction } from './Fraction.js';
import { type TaxSegment } from './TaxSegment.js';

export interface NetAmountSolution {
  isExact: boolean;
  netAmount: Fraction;
  segment: TaxSegment;
}
