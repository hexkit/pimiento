import { type ProductUpdate } from '@pimiento/backend-http';
import { type UpdateProductRequest } from '@pimiento/backend-product-grpc';

import { buildGrpcNullableValue } from './buildGrpcNullableValue.js';
import { buildGrpcPhysicalAttributesUpdate } from './buildGrpcPhysicalAttributesUpdate.js';
import { buildGrpcProductOptionSelection } from './buildGrpcProductOptionSelection.js';
import { buildGrpcProductStatus } from './buildGrpcProductStatus.js';
import { buildGrpcRepeatedValues } from './buildGrpcRepeatedValues.js';

export function buildGrpcUpdateProductRequest(
  storeId: string,
  productId: string,
  productUpdate: ProductUpdate,
): UpdateProductRequest {
  return {
    ...buildGrpcPhysicalAttributesUpdate(productUpdate),
    categoryIds: buildGrpcRepeatedValues(productUpdate.categoryIds),
    categoryIdsToAdd: productUpdate.categoryIdsToAdd ?? [],
    categoryIdsToRemove: productUpdate.categoryIdsToRemove ?? [],
    description: buildGrpcNullableValue(productUpdate.description),
    handle: productUpdate.handle,
    id: productId,
    imageUrls: buildGrpcRepeatedValues(productUpdate.imageUrls),
    options: buildGrpcRepeatedValues(
      productUpdate.options?.map(buildGrpcProductOptionSelection),
    ),
    shippingProfileId: buildGrpcNullableValue(productUpdate.shippingProfileId),
    status:
      productUpdate.status === undefined
        ? undefined
        : buildGrpcProductStatus(productUpdate.status),
    storeId,
    subtitle: buildGrpcNullableValue(productUpdate.subtitle),
    tagIds: buildGrpcRepeatedValues(productUpdate.tagIds),
    tagIdsToAdd: productUpdate.tagIdsToAdd ?? [],
    tagIdsToRemove: productUpdate.tagIdsToRemove ?? [],
    thumbnail: buildGrpcNullableValue(productUpdate.thumbnail),
    title: productUpdate.title,
    typeId: buildGrpcNullableValue(productUpdate.typeId),
  };
}
