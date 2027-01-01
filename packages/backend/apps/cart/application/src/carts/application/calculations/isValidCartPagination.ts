import { isValidPagination, type Pagination } from '@pimiento/backend-common';

import { MAX_CART_PAGE_SIZE } from '../data/cartPagination.js';

export function isValidCartPagination(pagination: Pagination): boolean {
  return (
    isValidPagination(pagination) && pagination.pageSize <= MAX_CART_PAGE_SIZE
  );
}
