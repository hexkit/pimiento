import { type Pagination } from '@pimiento/backend-common';

export function buildPageArgs(pagination: Pagination | undefined): {
  skip?: number;
  take?: number;
} {
  return pagination === undefined
    ? {}
    : {
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
      };
}
