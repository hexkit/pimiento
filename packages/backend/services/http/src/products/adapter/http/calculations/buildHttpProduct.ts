import {
  type Product as HttpProduct,
  type ProductImage as HttpProductImage,
  type ProductOptionSelection as HttpProductOptionSelection,
} from '@pimiento/backend-http';
import {
  type Product,
  type ProductImage,
  type ProductOptionSelection,
} from '@pimiento/backend-product-grpc';

import { buildHttpEffectiveTaxClass } from './buildHttpEffectiveTaxClass.js';
import { buildHttpPhysicalAttributes } from './buildHttpPhysicalAttributes.js';
import { buildHttpProductStatus } from './buildHttpProductStatus.js';

export function buildHttpProduct(product: Product | undefined): HttpProduct {
  if (product === undefined) {
    throw new Error('The product service answered without a product');
  }

  return {
    ...buildHttpPhysicalAttributes(product),
    categoryIds: product.categoryIds,
    description: product.description ?? null,
    effectiveTaxClass: buildHttpEffectiveTaxClass(product.effectiveTaxClass),
    handle: product.handle,
    id: product.id,
    images: product.images.map((image: ProductImage): HttpProductImage => ({
      id: image.id,
      url: image.url,
    })),
    options: product.options.map(
      (option: ProductOptionSelection): HttpProductOptionSelection => ({
        optionId: option.optionId,
        valueIds: option.valueIds,
      }),
    ),
    shippingProfileId: product.shippingProfileId ?? null,
    status: buildHttpProductStatus(product.status),
    storeId: product.storeId,
    subtitle: product.subtitle ?? null,
    tagIds: product.tagIds,
    thumbnail: product.thumbnail ?? null,
    title: product.title,
    typeId: product.typeId ?? null,
  };
}
