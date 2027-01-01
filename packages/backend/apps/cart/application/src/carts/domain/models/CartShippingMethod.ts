import { type MoneyAmount } from './MoneyAmount.js';

export interface CartShippingMethod {
  /** Kept once the cart is completed. */
  readonly amount: MoneyAmount | null;
  readonly id: string;
  readonly name: string;
  readonly shippingOptionId: string;
  readonly shippingProfileId: string;
}
