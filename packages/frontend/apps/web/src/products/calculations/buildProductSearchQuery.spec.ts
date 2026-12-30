import { beforeAll, describe, expect, it } from 'vitest';

import { buildProductSearchQuery } from './buildProductSearchQuery.ts';

describe(buildProductSearchQuery, () => {
  describe.each<
    [string, Parameters<typeof buildProductSearchQuery>[0], string]
  >([
    ['only a page', { page: 2, pageSize: 20 }, 'page=2&pageSize=20'],
    [
      'ids and statuses',
      {
        ids: ['a&b', 'c'],
        page: 1,
        pageSize: 2,
        statuses: ['draft', 'rejected'],
      },
      'ids=a%26b&ids=c&statuses=draft&statuses=rejected&page=1&pageSize=2',
    ],
    [
      'product ids and a name',
      { nameLike: 'shirt', page: 1, pageSize: 10, productIds: ['a', 'b'] },
      'productIds=a&productIds=b&nameLike=shirt&page=1&pageSize=10',
    ],
    [
      'an exact name',
      { name: 'TV', page: 1, pageSize: 10 },
      'name=TV&page=1&pageSize=10',
    ],
    [
      'parent category ids',
      { page: 1, pageSize: 10, parentCategoryIds: ['a', 'b'] },
      'parentCategoryIds=a&parentCategoryIds=b&page=1&pageSize=10',
    ],
    [
      'an exact value',
      { page: 1, pageSize: 10, value: 'XL' },
      'value=XL&page=1&pageSize=10',
    ],
    [
      'a title',
      { page: 1, pageSize: 5, titleLike: 'wool' },
      'titleLike=wool&page=1&pageSize=5',
    ],
    [
      'a value and exclusive options only',
      { isExclusive: true, page: 1, pageSize: 5, valueLike: 'red' },
      'isExclusive=true&valueLike=red&page=1&pageSize=5',
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: Parameters<typeof buildProductSearchQuery>[0],
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductSearchQuery(inputFixture);
        });

        it('should return the query', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
