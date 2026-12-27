import { type AppliedTaxTreatment } from './AppliedTaxTreatment.js';
import { type LinearFunction } from './LinearFunction.js';

/** What one rate, or one untaxed reason, of a tax does to a line. */
export interface TaxPart {
  amount: LinearFunction;
  base: LinearFunction;
  treatment: AppliedTaxTreatment;
}
