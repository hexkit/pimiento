import { isValidPagination, MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';

export function isValidPriceRegionFindQuery(
  query: PriceRegionFindQuery,
): boolean {
  return (
    query.pagination === undefined ||
    (isValidPagination(query.pagination) &&
      (query.filters.ids === undefined ||
        query.filters.ids.length <= MAX_PAGE_SIZE))
  );
}
