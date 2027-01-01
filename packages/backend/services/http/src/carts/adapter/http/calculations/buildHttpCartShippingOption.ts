import { type CartShippingOption } from '@pimiento/backend-cart-grpc';
import {
  type CartMoney as HttpCartMoney,
  type CartShippingOption as HttpCartShippingOption,
} from '@pimiento/backend-http';

import { buildHttpCartMoney } from './buildHttpCartMoney.js';

export function buildHttpCartShippingOption(
  cartShippingOption: CartShippingOption,
): HttpCartShippingOption {
  const amount: HttpCartMoney | null = buildHttpCartMoney(
    cartShippingOption.amount,
  );

  if (amount === null) {
    throw new Error(
      'The cart service answered with a shipping option without its amount',
    );
  }

  return {
    amount,
    id: cartShippingOption.id,
    name: cartShippingOption.name,
    shippingProfileId: cartShippingOption.shippingProfileId,
  };
}
