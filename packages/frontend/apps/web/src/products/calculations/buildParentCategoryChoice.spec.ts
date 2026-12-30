import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductCategory } from '@pimiento/backend-http';

import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { type ParentCategoryChoice } from '../models/ParentCategoryChoice.ts';
import { buildParentCategoryChoice } from './buildParentCategoryChoice.ts';

describe(buildParentCategoryChoice, () => {
  describe.each<
    [string, ProductCategory, string | undefined, ParentCategoryChoice]
  >([
    [
      'a new category',
      ProductCategoryFixtures.any,
      undefined,
      {
        id: ProductCategoryFixtures.any.id,
        isPossibleParent: true,
        label: 'Clothing',
      },
    ],
    [
      'the category itself',
      ProductCategoryFixtures.any,
      ProductCategoryFixtures.any.id,
      {
        id: ProductCategoryFixtures.any.id,
        isPossibleParent: false,
        label: 'Clothing',
      },
    ],
    [
      'a category two levels below',
      ProductCategoryFixtures.withParentCategoryIdSweaters,
      ProductCategoryFixtures.any.id,
      {
        id: ProductCategoryFixtures.withParentCategoryIdSweaters.id,
        isPossibleParent: false,
        label: 'Clothing / Sweaters / Wool sweaters',
      },
    ],
    [
      'the category above',
      ProductCategoryFixtures.any,
      ProductCategoryFixtures.withParentCategoryIdAny.id,
      {
        id: ProductCategoryFixtures.any.id,
        isPossibleParent: true,
        label: 'Clothing',
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      candidateFixture: ProductCategory,
      productCategoryIdFixture: string | undefined,
      expected: ParentCategoryChoice,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildParentCategoryChoice(
            candidateFixture,
            productCategoryIdFixture,
          );
        });

        it('should return the choice', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
