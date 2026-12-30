import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory } from '@pimiento/backend-http';

import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { type ProductRelation } from '../models/ProductRelation.ts';
import { findParentCategory } from './findParentCategory.ts';

describe(findParentCategory, () => {
  describe.each<[string, ProductCategory, ProductRelation | undefined]>([
    ['a top category', ProductCategoryFixtures.any, undefined],
    [
      'a category two levels down',
      ProductCategoryFixtures.withParentCategoryIdSweaters,
      ProductRelationFixtures.withParentCategory,
    ],
  ])(
    'having %s',
    (
      _: string,
      categoryFixture: ProductCategory,
      expected: ProductRelation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findParentCategory(categoryFixture);
        });

        it('should return the parent with its path, if any', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
