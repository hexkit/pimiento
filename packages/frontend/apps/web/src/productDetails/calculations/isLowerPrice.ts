import { type ProductVariantPrice } from '@pimiento/backend-http';

const DECIMAL_BASE: bigint = 10n;

export function isLowerPrice(
  price: ProductVariantPrice,
  otherPrice: ProductVariantPrice,
): boolean {
  return (
    BigInt(price.value) * DECIMAL_BASE ** BigInt(otherPrice.decimals) <
    BigInt(otherPrice.value) * DECIMAL_BASE ** BigInt(price.decimals)
  );
}
