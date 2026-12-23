import { beforeAll, describe, expect, it } from 'vitest';

import { buildFulfillmentSearchQuery } from './buildFulfillmentSearchQuery.ts';

interface FulfillmentSearchQueryCriteriaFixture {
  ids?: readonly string[];
  nameLike?: string;
  page: number;
  pageSize: number;
}

describe(buildFulfillmentSearchQuery, () => {
  describe.each<[string, FulfillmentSearchQueryCriteriaFixture, string]>([
    [
      'page and page size only',
      { page: 2, pageSize: 20 },
      'page=2&pageSize=20',
    ],
    [
      'several ids',
      { ids: ['a', 'b'], page: 1, pageSize: 20 },
      'ids=a&ids=b&page=1&pageSize=20',
    ],
    [
      'a name filter',
      { nameLike: 'Home & delivery', page: 1, pageSize: 20 },
      'nameLike=Home+%26+delivery&page=1&pageSize=20',
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: FulfillmentSearchQueryCriteriaFixture,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildFulfillmentSearchQuery(criteriaFixture);
        });

        it('should return the query string', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
