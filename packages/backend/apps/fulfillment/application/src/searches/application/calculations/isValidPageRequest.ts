import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type PageRequest } from '../models/PageRequest.js';

const MINIMUM_NATURAL_NUMBER: number = 1;

function isNaturalNumber(value: number): boolean {
  return Number.isSafeInteger(value) && value >= MINIMUM_NATURAL_NUMBER;
}

export function isValidPageRequest(request: PageRequest): boolean {
  return (
    (request.page === undefined || isNaturalNumber(request.page)) &&
    (request.pageSize === undefined ||
      (isNaturalNumber(request.pageSize) && request.pageSize <= MAX_PAGE_SIZE))
  );
}
