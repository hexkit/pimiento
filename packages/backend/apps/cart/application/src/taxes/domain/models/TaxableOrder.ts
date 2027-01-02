import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type TaxableItem } from './TaxableItem.js';
import { type TaxableShippingMethod } from './TaxableShippingMethod.js';
import { type TaxAddress } from './TaxAddress.js';

export interface TaxableOrder {
  readonly buyerAddress: TaxAddress;
  readonly currency: Currency;
  readonly destination: TaxAddress;
  readonly items: readonly TaxableItem[];
  readonly pricesIncludeTax: boolean;
  readonly shippingMethods: readonly TaxableShippingMethod[];
  readonly storeId: string;
  /** The calendar date whose tax rules apply, as yyyy-mm-dd. */
  readonly taxedOn: string;
}
