import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type TaxLine } from '../../../taxes/domain/models/TaxLine.js';
import { type CartAddress } from './CartAddress.js';
import { type CartItem } from './CartItem.js';
import { type CartShippingMethod } from './CartShippingMethod.js';
import { type MoneyAmount } from './MoneyAmount.js';

export interface Cart {
  readonly billingAddress: CartAddress | null;
  readonly completedAt: Date | null;
  readonly countryCode: string;
  readonly createdAt: Date;
  /** Kept once the cart is completed. */
  readonly currency: Currency | null;
  readonly id: string;
  readonly items: readonly CartItem[];
  /** Kept once the cart is completed. */
  readonly pricesIncludeTax: boolean | null;
  readonly shippingAddress: CartAddress | null;
  readonly shippingMethods: readonly CartShippingMethod[];
  readonly storeId: string;
  /** The calendar date whose taxes it has, as yyyy-mm-dd. Kept once the cart is completed. */
  readonly taxedOn: string | null;
  /** Kept once the cart is completed. */
  readonly taxLines: readonly TaxLine[] | null;
  /** What the user pays, taxes included. Kept once the cart is completed. */
  readonly total: MoneyAmount | null;
  readonly updatedAt: Date;
  readonly userId: string;
  readonly version: number;
}
