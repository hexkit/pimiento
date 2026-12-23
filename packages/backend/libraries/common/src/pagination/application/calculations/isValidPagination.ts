import { MAX_PAGE_SIZE } from '../data/paginationLimits.js';
import { type Pagination } from '../models/Pagination.js';

const MINIMUM_NATURAL_NUMBER: number = 1;

function isNaturalNumber(value: number): boolean {
  return Number.isSafeInteger(value) && value >= MINIMUM_NATURAL_NUMBER;
}

export function isValidPagination(pagination: Pagination): boolean {
  return (
    isNaturalNumber(pagination.page) &&
    isNaturalNumber(pagination.pageSize) &&
    pagination.pageSize <= MAX_PAGE_SIZE
  );
}
