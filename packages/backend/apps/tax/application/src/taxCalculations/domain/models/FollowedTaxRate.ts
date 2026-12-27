import { type AppliedTaxTreatment } from './AppliedTaxTreatment.js';
import { type Fraction } from './Fraction.js';

/** How a tax treats an item that a shipping charge follows. */
export interface FollowedTaxRate {
  /** The part of the price that the tax of the item is charged on. */
  baseMultiplier: Fraction;
  /** The part of the shipping charge that goes with the item. */
  share: Fraction;
  rateIncludesItself: boolean;
  treatment: AppliedTaxTreatment;
}
