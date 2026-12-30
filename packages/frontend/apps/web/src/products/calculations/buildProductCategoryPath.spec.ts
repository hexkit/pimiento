import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory } from '@pimiento/backend-http';

import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { buildProductCategoryPath } from './buildProductCategoryPath.ts';

describe(buildProductCategoryPath, () => {
  describe.each<[string, ProductCategory, string]>([
    ['a root category', ProductCategoryFixtures.any, 'Clothing'],
    [
      'a category with two ancestors',
      ProductCategoryFixtures.withParentCategoryIdSweaters,
      'Clothing / Sweaters / Wool sweaters',
    ],
  ])(
    'having %s',
    (_: string, categoryFixture: ProductCategory, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductCategoryPath(categoryFixture);
        });

        it('should return the names from the root', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
