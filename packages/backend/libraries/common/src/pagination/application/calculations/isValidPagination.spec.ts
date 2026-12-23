import { beforeAll, describe, expect, it } from 'vitest';

import { type Pagination } from '../models/Pagination.js';
import { isValidPagination } from './isValidPagination.js';

describe(isValidPagination, () => {
  describe.each<[string, Pagination, boolean]>([
    ['page 1 and page size 1', { page: 1, pageSize: 1 }, true],
    ['page 1000 and page size 50', { page: 1000, pageSize: 50 }, true],
    ['page 0', { page: 0, pageSize: 10 }, false],
    ['a negative page', { page: -1, pageSize: 10 }, false],
    ['a fractional page', { page: 1.5, pageSize: 10 }, false],
    ['a NaN page', { page: Number.NaN, pageSize: 10 }, false],
    [
      'an unsafe page',
      { page: Number.MAX_SAFE_INTEGER + 1, pageSize: 10 },
      false,
    ],
    ['page size 0', { page: 1, pageSize: 0 }, false],
    ['page size 51', { page: 1, pageSize: 51 }, false],
    ['a fractional page size', { page: 1, pageSize: 2.5 }, false],
  ])(
    'having %s',
    (_: string, paginationFixture: Pagination, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidPagination(paginationFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
