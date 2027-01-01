import {
  type Currency,
  type MoneyAmount,
} from '@pimiento/backend-cart-application';
import { type CartMoney } from '@pimiento/backend-cart-grpc';

export function buildCartMoneyMessage(
  amount: MoneyAmount | null,
  currency: Currency | null,
): CartMoney | undefined {
  return amount === null || currency === null
    ? undefined
    : {
        currencyCode: currency.code,
        decimals: amount.decimals,
        value: amount.value,
      };
}
