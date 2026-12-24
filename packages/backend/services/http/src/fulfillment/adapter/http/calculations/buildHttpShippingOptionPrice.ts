import { type ShippingOptionPrice } from '@pimiento/backend-http';
import { type Price } from '@pimiento/backend-price-currency-grpc';

export function buildHttpShippingOptionPrice(
  price: Price,
): ShippingOptionPrice {
  return {
    currencyCode: price.currencyCode,
    decimals: price.decimals,
    value: Number(price.value),
  };
}
