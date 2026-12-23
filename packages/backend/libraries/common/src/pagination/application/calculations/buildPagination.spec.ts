import { beforeAll, describe, expect, it } from 'vitest';

import { type Pagination } from '../models/Pagination.js';
import { buildPagination } from './buildPagination.js';

describe(buildPagination, () => {
  describe.each<[string, { page?: number; pageSize?: number }, Pagination]>([
    ['no page and no page size', {}, { page: 1, pageSize: 10 }],
    ['a page', { page: 3 }, { page: 3, pageSize: 10 }],
    ['a page size', { pageSize: 5 }, { page: 1, pageSize: 5 }],
    [
      'a page and a page size',
      { page: 2, pageSize: 20 },
      { page: 2, pageSize: 20 },
    ],
  ])(
    'having %s',
    (
      _: string,
      requestFixture: { page?: number; pageSize?: number },
      expected: Pagination,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildPagination(requestFixture);
        });

        it('should return the pagination', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
