import {
  type ProductVariant as HttpProductVariant,
  type ProductVariantPrice,
} from '@pimiento/backend-http';
import { type ProductVariant } from '@pimiento/backend-product-grpc';

import { buildHttpPhysicalAttributes } from './buildHttpPhysicalAttributes.js';

export function buildHttpProductVariant(
  productVariant: ProductVariant | undefined,
  prices: readonly ProductVariantPrice[],
): HttpProductVariant {
  if (productVariant === undefined) {
    throw new Error(
      'The product variant service answered without a product variant',
    );
  }

  return {
    ...buildHttpPhysicalAttributes(productVariant),
    barcode: productVariant.barcode ?? null,
    ean: productVariant.ean ?? null,
    id: productVariant.id,
    imageIds: productVariant.imageIds,
    optionValueIds: productVariant.optionValueIds,
    priceSet: {
      id: productVariant.priceSetId,
      prices: [...prices].sort(
        (first: ProductVariantPrice, second: ProductVariantPrice): number =>
          first.currencyCode.localeCompare(second.currencyCode),
      ),
    },
    productId: productVariant.productId,
    rank: productVariant.rank,
    sku: productVariant.sku ?? null,
    storeId: productVariant.storeId,
    thumbnail: productVariant.thumbnail ?? null,
    title: productVariant.title,
    upc: productVariant.upc ?? null,
  };
}
