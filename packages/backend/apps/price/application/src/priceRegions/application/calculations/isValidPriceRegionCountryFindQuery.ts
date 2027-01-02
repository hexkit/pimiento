import { isValidPagination, MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';

export function isValidPriceRegionCountryFindQuery(
  query: PriceRegionCountryFindQuery,
): boolean {
  return (
    query.pagination === undefined ||
    (isValidPagination(query.pagination) &&
      (query.filters.countryCodes === undefined ||
        query.filters.countryCodes.length <= MAX_PAGE_SIZE))
  );
}
