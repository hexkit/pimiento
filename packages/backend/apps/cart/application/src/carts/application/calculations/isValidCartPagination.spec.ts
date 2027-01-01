import { beforeAll, describe, expect, it } from 'vitest';

import { type Pagination } from '@pimiento/backend-common';

import { isValidCartPagination } from './isValidCartPagination.js';

describe(isValidCartPagination, () => {
  describe.each<[string, Pagination, boolean]>([
    ['the largest page', { page: 1, pageSize: 10 }, true],
    ['a page that is too large', { page: 1, pageSize: 11 }, false],
    ['no page', { page: 0, pageSize: 10 }, false],
  ])('having %s', (_: string, valueFixture: Pagination, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidCartPagination(valueFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
