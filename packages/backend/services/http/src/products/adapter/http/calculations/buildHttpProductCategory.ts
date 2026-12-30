import {
  type ProductCategory as HttpProductCategory,
  type ProductCategoryAncestor as HttpProductCategoryAncestor,
} from '@pimiento/backend-http';
import {
  type ProductCategory,
  type ProductCategoryAncestor,
} from '@pimiento/backend-product-grpc';

import { buildHttpEffectiveTaxClass } from './buildHttpEffectiveTaxClass.js';

export function buildHttpProductCategory(
  productCategory: ProductCategory | undefined,
): HttpProductCategory {
  if (productCategory === undefined) {
    throw new Error(
      'The product category service answered without a product category',
    );
  }

  return {
    ancestors: productCategory.ancestors.map(
      ({ id, name }: ProductCategoryAncestor): HttpProductCategoryAncestor => ({
        id,
        name,
      }),
    ),
    description: productCategory.description,
    effectiveTaxClass: buildHttpEffectiveTaxClass(
      productCategory.effectiveTaxClass,
    ),
    handle: productCategory.handle,
    id: productCategory.id,
    isActive: productCategory.isActive,
    isInternal: productCategory.isInternal,
    name: productCategory.name,
    parentCategoryId: productCategory.parentCategoryId ?? null,
    rank: productCategory.rank,
    storeId: productCategory.storeId,
    taxClassId: productCategory.taxClassId ?? null,
  };
}
