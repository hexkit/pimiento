import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductOptionFixtures } from '../../../application/fixtures/ProductOptionFixtures.js';
import { type ProductOptionFindFilters } from '../../../application/models/ProductOptionFindFilters.js';
import { ProductOptionWhereInputFromFindFiltersBuilder } from './ProductOptionWhereInputFromFindFiltersBuilder.js';

describe(ProductOptionWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductOptionWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductOptionWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ProductOptionFindFilters, Prisma.ProductOptionWhereInput]
    >([
      ['no filters', {}, {}],
      ['an exclusivity', { isExclusive: false }, { is_exclusive: false }],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ProductOptionFixtures.any.id] },
        { id: { in: [ProductOptionFixtures.any.id] } },
      ],
      [
        'store ids',
        { storeIds: [ProductOptionFixtures.any.storeId] },
        { store_id: { in: [ProductOptionFixtures.any.storeId] } },
      ],
      [
        'a title with LIKE wildcards',
        { titleLike: '50%_off' },
        { title: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [ProductOptionFixtures.any.id],
          storeIds: [ProductOptionFixtures.any.storeId],
          titleLike: 'Summ',
        },
        {
          id: { in: [ProductOptionFixtures.any.id] },
          store_id: { in: [ProductOptionFixtures.any.storeId] },
          title: { contains: 'Summ', mode: 'insensitive' },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ProductOptionFindFilters,
        expected: Prisma.ProductOptionWhereInput,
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
