import { type ProductVariantPrice } from '@pimiento/backend-http';
import { type LowestPrice } from '@pimiento/backend-product-grpc';

export function buildHttpLowestPrice({
  amount,
  currencyCode,
}: LowestPrice): ProductVariantPrice {
  if (amount === undefined) {
    throw new Error('The product service answered a price without an amount');
  }

  return {
    currencyCode,
    decimals: amount.decimals,
    value: Number(amount.value),
  };
}
