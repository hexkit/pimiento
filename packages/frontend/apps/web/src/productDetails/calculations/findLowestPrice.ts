import {
  type ProductVariantPrice,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { isLowerPrice } from './isLowerPrice.ts';

export function findLowestPrice(
  variants: readonly PublishedProductVariant[],
  currencyCode: string,
): ProductVariantPrice | undefined {
  return variants
    .flatMap(({ prices }: PublishedProductVariant) => prices)
    .filter(
      (price: ProductVariantPrice): boolean =>
        price.currencyCode === currencyCode,
    )
    .reduce<ProductVariantPrice | undefined>(
      (
        lowestPrice: ProductVariantPrice | undefined,
        price: ProductVariantPrice,
      ): ProductVariantPrice =>
        lowestPrice === undefined || isLowerPrice(price, lowestPrice)
          ? price
          : lowestPrice,
      undefined,
    );
}
