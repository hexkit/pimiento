import { beforeAll, describe, expect, it } from 'vitest';

import { ProductCategoryFixtures } from '../../application/fixtures/ProductCategoryFixtures.js';
import { type EffectiveTaxClass } from '../models/EffectiveTaxClass.js';
import { type ProductCategory } from '../models/ProductCategory.js';
import { findEffectiveTaxClass } from './findEffectiveTaxClass.js';

function buildProductCategory(
  mpath: string,
  taxClassId: string | null,
): ProductCategory {
  return {
    ...ProductCategoryFixtures.any,
    id: mpath.split('.').at(-1) as string,
    mpath,
    taxClassId,
  };
}

describe(findEffectiveTaxClass, () => {
  describe.each<[string, ProductCategory[], EffectiveTaxClass | null]>([
    ['no categories', [], null],
    [
      'no category with a tax class',
      [
        buildProductCategory('lighting', null),
        buildProductCategory('lighting.lamps', null),
      ],
      null,
    ],
    [
      'a category whose parent has a tax class',
      [
        buildProductCategory('clothing', 'clothing-tax-class'),
        buildProductCategory('clothing.jackets', null),
      ],
      { productCategoryId: 'clothing', taxClassId: 'clothing-tax-class' },
    ],
    [
      'a category whose distant ancestor has a tax class',
      [
        buildProductCategory('paper.stationery.notebooks', null),
        buildProductCategory('paper.stationery', null),
        buildProductCategory('paper', 'books-tax-class'),
      ],
      { productCategoryId: 'paper', taxClassId: 'books-tax-class' },
    ],
    [
      'a category with a tax class below another one with a tax class',
      [
        buildProductCategory('paper', 'books-tax-class'),
        buildProductCategory('paper.notebooks', 'notebooks-tax-class'),
      ],
      { productCategoryId: 'notebooks', taxClassId: 'notebooks-tax-class' },
    ],
    [
      'a deep category that inherits from a root beside a category of its own at depth 2',
      [
        buildProductCategory('gifts', 'bags-tax-class'),
        buildProductCategory('gifts.wrapped', null),
        buildProductCategory('gifts.wrapped.boxes', null),
        buildProductCategory('paper', null),
        buildProductCategory('paper.notebooks', 'notebooks-tax-class'),
      ],
      { productCategoryId: 'notebooks', taxClassId: 'notebooks-tax-class' },
    ],
    [
      'two tax classes set at the same depth',
      [
        buildProductCategory('paper', 'books-tax-class'),
        buildProductCategory('gifts', 'bags-tax-class'),
      ],
      { productCategoryId: 'paper', taxClassId: 'books-tax-class' },
    ],
    [
      'an inactive and internal category with a tax class',
      [
        {
          ...buildProductCategory('paper', 'books-tax-class'),
          isActive: false,
          isInternal: true,
        },
      ],
      { productCategoryId: 'paper', taxClassId: 'books-tax-class' },
    ],
  ])(
    'having %s',
    (
      _: string,
      productCategoriesFixture: ProductCategory[],
      expected: EffectiveTaxClass | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findEffectiveTaxClass(productCategoriesFixture);
        });

        it('should return the effective tax class', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
