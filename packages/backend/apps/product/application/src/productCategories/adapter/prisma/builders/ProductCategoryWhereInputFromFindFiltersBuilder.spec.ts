import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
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
        'store ids',
        { storeIds: [ProductCategoryFixtures.any.storeId] },
        { store_id: { in: [ProductCategoryFixtures.any.storeId] } },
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
          nameLike: 'Summ',
          storeIds: [ProductCategoryFixtures.any.storeId],
        },
        {
          id: { in: [ProductCategoryFixtures.any.id] },
          name: { contains: 'Summ', mode: 'insensitive' },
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
