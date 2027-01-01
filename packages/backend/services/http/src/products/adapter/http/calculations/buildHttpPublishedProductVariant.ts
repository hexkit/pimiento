import { type PublishedProductVariant as HttpPublishedProductVariant } from '@pimiento/backend-http';
import { type PublishedProductVariant } from '@pimiento/backend-product-grpc';

import { buildHttpLowestPrice } from './buildHttpLowestPrice.js';

export function buildHttpPublishedProductVariant(
  publishedProductVariant: PublishedProductVariant,
): HttpPublishedProductVariant {
  return {
    id: publishedProductVariant.id,
    imageIds: publishedProductVariant.imageIds,
    optionValueIds: publishedProductVariant.optionValueIds,
    prices: publishedProductVariant.lowestPrices.map(buildHttpLowestPrice),
    productId: publishedProductVariant.productId,
    thumbnail: publishedProductVariant.thumbnail ?? null,
    title: publishedProductVariant.title,
  };
}
