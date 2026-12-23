import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../data/paginationLimits.js';
import { type Pagination } from '../models/Pagination.js';

export function buildPagination(request: {
  readonly page?: number | undefined;
  readonly pageSize?: number | undefined;
}): Pagination {
  return {
    page: request.page ?? DEFAULT_PAGE,
    pageSize: request.pageSize ?? DEFAULT_PAGE_SIZE,
  };
}
