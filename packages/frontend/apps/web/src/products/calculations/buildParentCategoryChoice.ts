import {
  type ProductCategory,
  type ProductCategoryAncestor,
} from '@pimiento/backend-http';

import { type ParentCategoryChoice } from '../models/ParentCategoryChoice.ts';
import { buildProductCategoryPath } from './buildProductCategoryPath.ts';

export function buildParentCategoryChoice(
  candidate: ProductCategory,
  productCategoryId: string | undefined,
): ParentCategoryChoice {
  return {
    id: candidate.id,
    isPossibleParent:
      candidate.id !== productCategoryId &&
      !candidate.ancestors.some(
        ({ id }: ProductCategoryAncestor): boolean => id === productCategoryId,
      ),
    label: buildProductCategoryPath(candidate),
  };
}
