import { beforeAll, describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type FindQuery } from '../models/FindQuery.js';
import { isValidFindQuery } from './isValidFindQuery.js';

const TOO_MANY_IDS_FIXTURE: string[] = Array.from(
  { length: MAX_PAGE_SIZE + 1 },
  (_: unknown, index: number): string => String(index),
);

describe(isValidFindQuery, () => {
  describe.each<[string, FindQuery, boolean]>([
    ['no pagination', { filters: {}, pagination: undefined }, true],
    [
      'no pagination and more ids than a page',
      { filters: { ids: TOO_MANY_IDS_FIXTURE }, pagination: undefined },
      true,
    ],
    [
      'a valid page',
      { filters: { ids: ['id'] }, pagination: { page: 1, pageSize: 10 } },
      true,
    ],
    [
      'page zero',
      { filters: {}, pagination: { page: 0, pageSize: 10 } },
      false,
    ],
    [
      'a page and more ids than it holds',
      {
        filters: { ids: TOO_MANY_IDS_FIXTURE },
        pagination: { page: 1, pageSize: 10 },
      },
      false,
    ],
  ])('having %s', (_: string, queryFixture: FindQuery, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidFindQuery(queryFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
