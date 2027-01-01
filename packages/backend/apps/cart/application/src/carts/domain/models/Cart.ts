import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type CartAddress } from './CartAddress.js';
import { type CartItem } from './CartItem.js';
import { type CartShippingMethod } from './CartShippingMethod.js';

export interface Cart {
  readonly billingAddress: CartAddress | null;
  readonly completedAt: Date | null;
  readonly countryCode: string;
  readonly createdAt: Date;
  /** Kept once the cart is completed. */
  readonly currency: Currency | null;
  readonly id: string;
  readonly items: readonly CartItem[];
  readonly shippingAddress: CartAddress | null;
  readonly shippingMethods: readonly CartShippingMethod[];
  readonly storeId: string;
  readonly updatedAt: Date;
  readonly userId: string;
  readonly version: number;
}
