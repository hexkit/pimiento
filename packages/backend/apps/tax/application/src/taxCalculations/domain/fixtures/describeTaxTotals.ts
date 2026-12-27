import { type TaxCalculation } from '../models/TaxCalculation.js';
import { describeDecimal } from './describeDecimal.js';

/** The net, gross and payable amounts. */
export function describeTaxTotals({ totals }: TaxCalculation): string[] | null {
  return totals === null
    ? null
    : [totals.netAmount, totals.grossAmount, totals.payableAmount].map(
        describeDecimal,
      );
}
