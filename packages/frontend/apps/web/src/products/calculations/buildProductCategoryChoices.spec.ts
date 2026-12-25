import { beforeAll, describe, expect, it } from 'vitest';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { type ProductCategoryBranch } from '../models/ProductCategoryBranch.ts';
import { buildProductCategoryChoices } from './buildProductCategoryChoices.ts';

describe(buildProductCategoryChoices, () => {
  describe.each<[string, ProductCategoryBranch[], SelectChoice[]]>([
    [
      'a root branch and a nested one',
      [
        { ancestors: [], category: ProductCategoryFixtures.any },
        {
          ancestors: [ProductCategoryFixtures.any],
          category: ProductCategoryFixtures.withParentCategoryIdAny,
        },
      ],
      [
        { label: 'Clothing', value: ProductCategoryFixtures.any.id },
        {
          label: 'Clothing / Sweaters',
          value: ProductCategoryFixtures.withParentCategoryIdAny.id,
        },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: ProductCategoryBranch[],
      expected: SelectChoice[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductCategoryChoices(inputFixture);
        });

        it('should return a choice labelled with the path of each category', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
