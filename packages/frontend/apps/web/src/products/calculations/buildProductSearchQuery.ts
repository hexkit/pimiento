import { type ProductStatus } from '@pimiento/backend-http';

interface ProductSearchQueryCriteria {
  ids?: readonly string[];
  isExclusive?: boolean;
  name?: string;
  nameLike?: string;
  page: number;
  pageSize: number;
  parentCategoryIds?: readonly string[];
  productIds?: readonly string[];
  statuses?: readonly ProductStatus[];
  titleLike?: string;
  value?: string;
  valueLike?: string;
}

export function buildProductSearchQuery(
  criteria: ProductSearchQueryCriteria,
): string {
  const query: URLSearchParams = new URLSearchParams();

  for (const id of criteria.ids ?? []) {
    query.append('ids', id);
  }

  for (const parentCategoryId of criteria.parentCategoryIds ?? []) {
    query.append('parentCategoryIds', parentCategoryId);
  }

  for (const productId of criteria.productIds ?? []) {
    query.append('productIds', productId);
  }

  for (const status of criteria.statuses ?? []) {
    query.append('statuses', status);
  }

  if (criteria.isExclusive !== undefined) {
    query.set('isExclusive', String(criteria.isExclusive));
  }

  if (criteria.name !== undefined) {
    query.set('name', criteria.name);
  }

  if (criteria.nameLike !== undefined) {
    query.set('nameLike', criteria.nameLike);
  }

  if (criteria.titleLike !== undefined) {
    query.set('titleLike', criteria.titleLike);
  }

  if (criteria.value !== undefined) {
    query.set('value', criteria.value);
  }

  if (criteria.valueLike !== undefined) {
    query.set('valueLike', criteria.valueLike);
  }

  query.set('page', String(criteria.page));
  query.set('pageSize', String(criteria.pageSize));

  return query.toString();
}
