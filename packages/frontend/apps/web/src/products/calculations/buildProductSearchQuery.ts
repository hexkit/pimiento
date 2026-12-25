import { type ProductStatus } from '@pimiento/backend-http';

interface ProductSearchQueryCriteria {
  ids?: readonly string[];
  isExclusive?: boolean;
  page: number;
  pageSize: number;
  statuses?: readonly ProductStatus[];
  titleLike?: string;
  valueLike?: string;
}

export function buildProductSearchQuery(
  criteria: ProductSearchQueryCriteria,
): string {
  const query: URLSearchParams = new URLSearchParams();

  for (const id of criteria.ids ?? []) {
    query.append('ids', id);
  }

  for (const status of criteria.statuses ?? []) {
    query.append('statuses', status);
  }

  if (criteria.isExclusive !== undefined) {
    query.set('isExclusive', String(criteria.isExclusive));
  }

  if (criteria.titleLike !== undefined) {
    query.set('titleLike', criteria.titleLike);
  }

  if (criteria.valueLike !== undefined) {
    query.set('valueLike', criteria.valueLike);
  }

  query.set('page', String(criteria.page));
  query.set('pageSize', String(criteria.pageSize));

  return query.toString();
}
