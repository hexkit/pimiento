import {
  type ProductCategory,
  type ProductCategoryAncestor,
} from '@pimiento/backend-http';

import { type ProductRelation } from '../models/ProductRelation.ts';
import { buildProductCategoryPath } from './buildProductCategoryPath.ts';

export function findParentCategory({
  ancestors,
}: Pick<ProductCategory, 'ancestors'>): ProductRelation | undefined {
  const parent: ProductCategoryAncestor | undefined = ancestors.at(-1);

  return parent === undefined
    ? undefined
    : {
        id: parent.id,
        label: buildProductCategoryPath({
          ancestors: ancestors.slice(0, -1),
          name: parent.name,
        }),
      };
}
