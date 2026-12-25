import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory } from '@pimiento/backend-http';

import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { type ProductCategoryBranch } from '../models/ProductCategoryBranch.ts';
import { buildProductCategoryBranches } from './buildProductCategoryBranches.ts';

const SECOND_ROOT_FIXTURE: ProductCategory = {
  ...ProductCategoryFixtures.any,
  id: 'second-root-id',
  name: 'Home',
};

describe(buildProductCategoryBranches, () => {
  describe.each<[string, ProductCategory[], ProductCategoryBranch[]]>([
    ['no categories', [], []],
    [
      'descendants before their ancestors',
      [
        ProductCategoryFixtures.withParentCategoryIdSweaters,
        ProductCategoryFixtures.withParentCategoryIdAny,
        SECOND_ROOT_FIXTURE,
        ProductCategoryFixtures.any,
      ],
      [
        { ancestors: [], category: SECOND_ROOT_FIXTURE },
        { ancestors: [], category: ProductCategoryFixtures.any },
        {
          ancestors: [ProductCategoryFixtures.any],
          category: ProductCategoryFixtures.withParentCategoryIdAny,
        },
        {
          ancestors: [
            ProductCategoryFixtures.any,
            ProductCategoryFixtures.withParentCategoryIdAny,
          ],
          category: ProductCategoryFixtures.withParentCategoryIdSweaters,
        },
      ],
    ],
    [
      'a category whose parent is not listed',
      [ProductCategoryFixtures.withParentCategoryIdAny],
      [
        {
          ancestors: [],
          category: ProductCategoryFixtures.withParentCategoryIdAny,
        },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: ProductCategory[],
      expected: ProductCategoryBranch[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductCategoryBranches(inputFixture);
        });

        it('should return each category after its ancestors', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
