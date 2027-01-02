import { type Decimal } from './Decimal.js';
import { type TaxAddress } from './TaxAddress.js';

export interface TaxableShippingMethod {
  readonly amount: Decimal;
  readonly id: string;
  /** Where its delivery leaves from. */
  readonly origin: TaxAddress;
}
