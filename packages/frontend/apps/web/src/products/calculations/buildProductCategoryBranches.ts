import { type ProductCategory } from '@pimiento/backend-http';

import { type ProductCategoryBranch } from '../models/ProductCategoryBranch.ts';

export function buildProductCategoryBranches(
  categories: readonly ProductCategory[],
): ProductCategoryBranch[] {
  const categoryIds: ReadonlySet<string> = new Set(
    categories.map((category: ProductCategory): string => category.id),
  );

  function listDescendantBranches(
    parent: ProductCategory,
    parentAncestors: readonly ProductCategory[],
  ): ProductCategoryBranch[] {
    return listBranches(
      categories.filter(
        (category: ProductCategory): boolean =>
          category.parentCategoryId === parent.id,
      ),
      [...parentAncestors, parent],
    );
  }

  function listBranches(
    siblings: readonly ProductCategory[],
    ancestors: readonly ProductCategory[],
  ): ProductCategoryBranch[] {
    return siblings.flatMap(
      (category: ProductCategory): ProductCategoryBranch[] => [
        { ancestors, category },
        ...listDescendantBranches(category, ancestors),
      ],
    );
  }

  return listBranches(
    categories.filter(
      (category: ProductCategory): boolean =>
        category.parentCategoryId === null ||
        !categoryIds.has(category.parentCategoryId),
    ),
    [],
  );
}
