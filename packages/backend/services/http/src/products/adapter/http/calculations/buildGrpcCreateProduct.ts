import { type ProductCreation } from '@pimiento/backend-http';
import {
  type CreateProduct,
  ProductStatus,
} from '@pimiento/backend-product-grpc';

import { buildGrpcPhysicalAttributes } from './buildGrpcPhysicalAttributes.js';
import { buildGrpcProductOptionSelection } from './buildGrpcProductOptionSelection.js';
import { buildGrpcProductStatus } from './buildGrpcProductStatus.js';

export function buildGrpcCreateProduct(
  productCreation: ProductCreation,
): CreateProduct {
  return {
    ...buildGrpcPhysicalAttributes(productCreation),
    categoryIds: productCreation.categoryIds ?? [],
    description: productCreation.description,
    handle: productCreation.handle,
    imageUrls: productCreation.imageUrls ?? [],
    options: (productCreation.options ?? []).map(
      buildGrpcProductOptionSelection,
    ),
    shippingProfileId: productCreation.shippingProfileId,
    status:
      productCreation.status === undefined
        ? ProductStatus.PRODUCT_STATUS_UNSPECIFIED
        : buildGrpcProductStatus(productCreation.status),
    subtitle: productCreation.subtitle,
    tagIds: productCreation.tagIds ?? [],
    thumbnail: productCreation.thumbnail,
    title: productCreation.title,
    typeId: productCreation.typeId,
  };
}
