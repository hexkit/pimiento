import { isValidPagination, MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type FindQuery } from '../models/FindQuery.js';

const MINIMUM_SEARCHED_TEXT_CODE_POINTS: number = 3;

function isValidSearchedText(searchedText: string | undefined): boolean {
  return (
    searchedText === undefined ||
    Array.from(searchedText.trim()).length >= MINIMUM_SEARCHED_TEXT_CODE_POINTS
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

export function isValidFindQuery(
  query: FindQuery,
  searchedText?: string,
): boolean {
  return isValidSearchedText(searchedText) && isValidPage(query);
}
