import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategoryListFilter } from '../models/ProductCategoryListFilter.ts';
import { readProductCategoryListFilter } from './readProductCategoryListFilter.ts';

describe(readProductCategoryListFilter, () => {
  describe.each<
    [
      string,
      Parameters<typeof readProductCategoryListFilter>[0],
      ProductCategoryListFilter,
    ]
  >([
    [
      'no parameters',
      {},
      { parentCategoryId: undefined, searchText: undefined },
    ],
    [
      'an empty parent and an empty search',
      { parent: '', search: ' ' },
      { parentCategoryId: undefined, searchText: undefined },
    ],
    [
      'several parents and several searches',
      { parent: ['a', 'b'], search: ['TV', 'Hats'] },
      { parentCategoryId: undefined, searchText: undefined },
    ],
    [
      'a parent',
      { parent: 'parent-id' },
      { parentCategoryId: 'parent-id', searchText: undefined },
    ],
    [
      'a search surrounded by spaces',
      { search: ' TV ' },
      { parentCategoryId: undefined, searchText: 'TV' },
    ],
    [
      'a parent and a search',
      { parent: 'parent-id', search: 'TV' },
      { parentCategoryId: undefined, searchText: 'TV' },
    ],
  ])(
    'having %s',
    (
      _: string,
      parametersFixture: Parameters<typeof readProductCategoryListFilter>[0],
      expected: ProductCategoryListFilter,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductCategoryListFilter(parametersFixture);
        });

        it('should return the filter', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
