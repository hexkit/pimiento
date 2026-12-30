import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductPageNumbers } from '../models/ProductPageNumbers.ts';
import { buildProductPageQuery } from './buildProductPageQuery.ts';

describe(buildProductPageQuery, () => {
  describe.each<[string, ProductPageNumbers, Record<string, string>]>([
    ['only first pages', { categoryPage: 1, tagPage: 1, variantPage: 1 }, {}],
    [
      'later pages',
      { categoryPage: 2, tagPage: 3, variantPage: 4 },
      { categoryPage: '2', page: '4', tagPage: '3' },
    ],
  ])(
    'having %s',
    (
      _: string,
      pageNumbersFixture: ProductPageNumbers,
      expected: Record<string, string>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductPageQuery(pageNumbersFixture);
        });

        it('should return the parameters of the later pages', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
