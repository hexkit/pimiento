import { type ProductVariantPrice } from '@pimiento/backend-http';

export function findShownPrice(
  prices: readonly ProductVariantPrice[],
  currencyCode: string,
): ProductVariantPrice | undefined {
  return (
    prices.find(
      (price: ProductVariantPrice): boolean =>
        price.currencyCode === currencyCode,
    ) ?? prices[0]
  );
}
