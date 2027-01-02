import { type StockLocationAddress } from '../../../fulfillment/domain/models/StockLocationAddress.js';
import { type MoneyAmount } from './MoneyAmount.js';

export interface CartShippingMethod {
  /** Kept once the cart is completed. */
  readonly amount: MoneyAmount | null;
  readonly id: string;
  readonly name: string;
  /** Where its delivery leaves from. Kept once the cart is completed. */
  readonly originAddress: StockLocationAddress | null;
  readonly shippingOptionId: string;
  readonly shippingProfileId: string;
  /** Kept once the cart is completed. */
  readonly stockLocationId: string | null;
}
