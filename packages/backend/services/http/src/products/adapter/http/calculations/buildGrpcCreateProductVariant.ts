import { type ProductVariantCreation } from '@pimiento/backend-http';
import { type CreateProductVariant } from '@pimiento/backend-product-grpc';

import { buildGrpcPhysicalAttributes } from './buildGrpcPhysicalAttributes.js';
import { buildGrpcProductVariantPriceSet } from './buildGrpcProductVariantPriceSet.js';

export function buildGrpcCreateProductVariant(
  productVariantCreation: ProductVariantCreation,
): CreateProductVariant {
  return {
    ...buildGrpcPhysicalAttributes(productVariantCreation),
    barcode: productVariantCreation.barcode,
    ean: productVariantCreation.ean,
    imageIds: productVariantCreation.imageIds ?? [],
    optionValueIds: productVariantCreation.optionValueIds ?? [],
    priceSet: buildGrpcProductVariantPriceSet(productVariantCreation.priceSet),
    rank: productVariantCreation.rank,
    sku: productVariantCreation.sku,
    thumbnail: productVariantCreation.thumbnail,
    title: productVariantCreation.title,
    upc: productVariantCreation.upc,
  };
}
