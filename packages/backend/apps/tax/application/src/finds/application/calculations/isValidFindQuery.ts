import { isValidPagination, MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { isStorableText } from '../../../fields/domain/calculations/isStorableText.js';
import { type FindQuery } from '../models/FindQuery.js';

const MINIMUM_NAME_LIKE_CODE_POINTS: number = 3;

function isValidNameLike(nameLike: string | undefined): boolean {
  return (
    nameLike === undefined ||
    (isStorableText(nameLike) &&
      Array.from(nameLike.trim()).length >= MINIMUM_NAME_LIKE_CODE_POINTS)
  );
}

function isValidPage(query: FindQuery): boolean {
  return (
    query.pagination === undefined ||
    (isValidPagination(query.pagination) &&
      (query.filters.ids === undefined ||
        query.filters.ids.length <= MAX_PAGE_SIZE))
  );
}

export function isValidFindQuery(query: FindQuery): boolean {
  return isValidNameLike(query.filters.nameLike) && isValidPage(query);
}
