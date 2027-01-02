import { type Decimal } from './Decimal.js';

export interface TaxableItem {
  /** For the whole quantity. */
  readonly amount: Decimal;
  readonly id: string;
  readonly quantity: number;
  /** The one that sends the item. */
  readonly shippingMethodId: string;
  readonly taxClassId: string | null;
}
