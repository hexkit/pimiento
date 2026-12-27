import { MAX_PAGE_SIZE, isValidPagination } from '@pimiento/backend-common';

import { type FindQuery } from '../models/FindQuery.js';

export function isValidFindQuery(query: FindQuery): boolean {
  return (
    query.pagination === undefined ||
    (isValidPagination(query.pagination) &&
      (query.filters.ids === undefined ||
        query.filters.ids.length <= MAX_PAGE_SIZE))
  );
}
