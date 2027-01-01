import { type CartMoney } from '@pimiento/backend-cart-grpc';
import { type CartMoney as HttpCartMoney } from '@pimiento/backend-http';

export function buildHttpCartMoney(
  money: CartMoney | undefined,
): HttpCartMoney | null {
  if (money === undefined) {
    return null;
  }

  return {
    currencyCode: money.currencyCode,
    decimals: money.decimals,
    value: Number(money.value),
  };
}
