import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductFixtures } from '../../../../products/application/fixtures/ProductFixtures.js';
import { ProductCategoryFixtures } from '../../../application/fixtures/ProductCategoryFixtures.js';
import { type ProductCategoryFindFilters } from '../../../application/models/ProductCategoryFindFilters.js';
import { ProductCategoryWhereInputFromFindFiltersBuilder } from './ProductCategoryWhereInputFromFindFiltersBuilder.js';

describe(ProductCategoryWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductCategoryWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductCategoryWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ProductCategoryFindFilters, Prisma.ProductCategoryWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ProductCategoryFixtures.any.id] },
        { id: { in: [ProductCategoryFixtures.any.id] } },
      ],
      [
        'parent category ids',
        { parentCategoryIds: [ProductCategoryFixtures.any.id] },
        { parent_category_id: { in: [ProductCategoryFixtures.any.id] } },
      ],
      [
        'product ids',
        { productIds: [ProductFixtures.any.id] },
        {
          products: { some: { product_id: { in: [ProductFixtures.any.id] } } },
        },
      ],
      [
        'store ids',
        { storeIds: [ProductCategoryFixtures.any.storeId] },
        { store_id: { in: [ProductCategoryFixtures.any.storeId] } },
      ],
      [
        'an exact name with LIKE wildcards',
        { name: '50%_off' },
        { name: { equals: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'a name with LIKE wildcards',
        { nameLike: '50%_off' },
        { name: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [ProductCategoryFixtures.any.id],
          name: 'Summer',
          nameLike: 'Summ',
          parentCategoryIds: [ProductCategoryFixtures.any.id],
          productIds: [ProductFixtures.any.id],
          storeIds: [ProductCategoryFixtures.any.storeId],
        },
        {
          id: { in: [ProductCategoryFixtures.any.id] },
          name: { contains: 'Summ', equals: 'Summer', mode: 'insensitive' },
          parent_category_id: { in: [ProductCategoryFixtures.any.id] },
          products: { some: { product_id: { in: [ProductFixtures.any.id] } } },
          store_id: { in: [ProductCategoryFixtures.any.storeId] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ProductCategoryFindFilters,
        expected: Prisma.ProductCategoryWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
