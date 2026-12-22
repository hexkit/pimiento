import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type NameSearch } from '../models/NameSearch.js';

const MINIMUM_NAME_LIKE_CODE_POINTS: number = 3;
const MINIMUM_NATURAL_NUMBER: number = 1;

function isNaturalNumber(value: number): boolean {
  return Number.isSafeInteger(value) && value >= MINIMUM_NATURAL_NUMBER;
}

function isValidNameLike(nameLike: string): boolean {
  return Array.from(nameLike.trim()).length >= MINIMUM_NAME_LIKE_CODE_POINTS;
}

function isValidPage(page: number | undefined): boolean {
  return page === undefined || isNaturalNumber(page);
}

function isValidPageSize(pageSize: number | undefined): boolean {
  return (
    pageSize === undefined ||
    (isNaturalNumber(pageSize) && pageSize <= MAX_PAGE_SIZE)
  );
}

export function isValidNameSearch(search: NameSearch): boolean {
  return (
    isValidNameLike(search.nameLike) &&
    isValidPage(search.page) &&
    isValidPageSize(search.pageSize)
  );
}
