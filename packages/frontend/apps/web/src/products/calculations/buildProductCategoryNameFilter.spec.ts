import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategoryNameFilter } from '../models/ProductCategoryNameFilter.ts';
import { buildProductCategoryNameFilter } from './buildProductCategoryNameFilter.ts';

describe(buildProductCategoryNameFilter, () => {
  describe.each<[string, string | undefined, ProductCategoryNameFilter]>([
    ['no text', undefined, {}],
    ['a text of two characters', 'TV', { name: 'TV' }],
    ['a longer text', 'shirt', { nameLike: 'shirt' }],
  ])(
    'having %s',
    (
      _: string,
      textFixture: string | undefined,
      expected: ProductCategoryNameFilter,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductCategoryNameFilter(textFixture);
        });

        it('should return the filter', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
