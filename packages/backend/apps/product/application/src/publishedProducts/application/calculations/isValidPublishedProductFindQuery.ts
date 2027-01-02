import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { MAX_PUBLISHED_PRODUCT_PAGE_SIZE } from '../data/publishedProductPagination.js';
import { type PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';

export function isValidPublishedProductFindQuery(
  query: PublishedProductFindQuery,
): boolean {
  return (
    isValidFindQuery(query) &&
    query.pagination.pageSize <= MAX_PUBLISHED_PRODUCT_PAGE_SIZE
  );
}
