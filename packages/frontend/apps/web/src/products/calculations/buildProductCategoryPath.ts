import {
  type ProductCategory,
  type ProductCategoryAncestor,
} from '@pimiento/backend-http';

const PATH_SEPARATOR: string = ' / ';

export function buildProductCategoryPath({
  ancestors,
  name,
}: Pick<ProductCategory, 'ancestors' | 'name'>): string {
  return [
    ...ancestors.map(
      (ancestor: ProductCategoryAncestor): string => ancestor.name,
    ),
    name,
  ].join(PATH_SEPARATOR);
}
