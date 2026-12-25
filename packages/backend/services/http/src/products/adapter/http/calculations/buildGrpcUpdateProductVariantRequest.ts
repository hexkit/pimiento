import { type ProductVariantUpdate } from '@pimiento/backend-http';
import {
  type ProductVariant,
  type UpdateProductVariantRequest,
} from '@pimiento/backend-product-grpc';

import { buildGrpcNullableValue } from './buildGrpcNullableValue.js';
import { buildGrpcPhysicalAttributesUpdate } from './buildGrpcPhysicalAttributesUpdate.js';
import { buildGrpcProductVariantPriceSet } from './buildGrpcProductVariantPriceSet.js';
import { buildGrpcRepeatedValues } from './buildGrpcRepeatedValues.js';

export function buildGrpcUpdateProductVariantRequest(
  productVariant: Pick<ProductVariant, 'id' | 'productId' | 'storeId'>,
  productVariantUpdate: ProductVariantUpdate,
): UpdateProductVariantRequest {
  return {
    ...buildGrpcPhysicalAttributesUpdate(productVariantUpdate),
    barcode: buildGrpcNullableValue(productVariantUpdate.barcode),
    ean: buildGrpcNullableValue(productVariantUpdate.ean),
    id: productVariant.id,
    imageIds: buildGrpcRepeatedValues(productVariantUpdate.imageIds),
    optionValueIds: buildGrpcRepeatedValues(
      productVariantUpdate.optionValueIds,
    ),
    priceSet:
      productVariantUpdate.priceSet === undefined
        ? undefined
        : buildGrpcProductVariantPriceSet(productVariantUpdate.priceSet),
    productId: productVariant.productId,
    rank: productVariantUpdate.rank,
    sku: buildGrpcNullableValue(productVariantUpdate.sku),
    storeId: productVariant.storeId,
    thumbnail: buildGrpcNullableValue(productVariantUpdate.thumbnail),
    title: productVariantUpdate.title,
    upc: buildGrpcNullableValue(productVariantUpdate.upc),
  };
}
