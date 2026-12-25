import { type ProductVariantPrice } from '@pimiento/backend-http';
import { type Price } from '@pimiento/backend-price-currency-grpc';

export function buildHttpProductVariantPrice(
  price: Price,
): ProductVariantPrice {
  return {
    currencyCode: price.currencyCode,
    decimals: price.decimals,
    value: Number(price.value),
  };
}
