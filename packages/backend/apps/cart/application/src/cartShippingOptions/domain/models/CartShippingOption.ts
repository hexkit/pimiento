import { type MoneyAmount } from '../../../carts/domain/models/MoneyAmount.js';

export interface CartShippingOption {
  readonly amount: MoneyAmount;
  readonly currencyCode: string;
  readonly id: string;
  readonly name: string;
  readonly shippingProfileId: string;
}
