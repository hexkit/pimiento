import { type Tax } from './Tax.js';

/** A tax of an item, of a shipping method, or, without both, of the whole order. */
export interface TaxLine extends Tax {
  readonly itemId: string | null;
  readonly shippingMethodId: string | null;
  readonly taxRuleId: string;
}
