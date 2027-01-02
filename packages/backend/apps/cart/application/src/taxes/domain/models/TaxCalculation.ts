import { type Decimal } from './Decimal.js';
import { type TaxCalculationType } from './TaxCalculationType.js';
import { type TaxLine } from './TaxLine.js';

export interface CompleteTaxCalculation {
  readonly taxLines: readonly TaxLine[];
  /** What the user pays. */
  readonly total: Decimal;
  readonly type: TaxCalculationType.calculated;
}

interface FailedTaxCalculation {
  readonly type:
    | TaxCalculationType.addressIncomplete
    | TaxCalculationType.unknown;
}

export type TaxCalculation = CompleteTaxCalculation | FailedTaxCalculation;
