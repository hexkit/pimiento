import { buildPagination, type Pagination } from '@pimiento/backend-common';
import { type Pagination as PaginationMessage } from '@pimiento/backend-tax-grpc';

export function readPagination(
  message: PaginationMessage | undefined,
): Pagination | undefined {
  return message === undefined ? undefined : buildPagination(message);
}
