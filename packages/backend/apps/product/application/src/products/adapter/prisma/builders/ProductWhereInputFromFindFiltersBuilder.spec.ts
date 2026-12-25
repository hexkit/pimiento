import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { type ProductFindFilters } from '../../../application/models/ProductFindFilters.js';
import { ProductStatus } from '../../../domain/models/ProductStatus.js';
import { ProductWhereInputFromFindFiltersBuilder } from './ProductWhereInputFromFindFiltersBuilder.js';

describe(ProductWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, ProductFindFilters, Prisma.ProductWhereInput]>([
      ['no filters', {}, {}],
      [
        'statuses',
        { statuses: [ProductStatus.draft] },
        { status: { in: ['draft'] } },
      ],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ProductFixtures.any.id] },
        { id: { in: [ProductFixtures.any.id] } },
      ],
      [
        'store ids',
        { storeIds: [ProductFixtures.any.storeId] },
        { store_id: { in: [ProductFixtures.any.storeId] } },
      ],
      [
        'a title with LIKE wildcards',
        { titleLike: '50%_off' },
        { title: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [ProductFixtures.any.id],
          storeIds: [ProductFixtures.any.storeId],
          titleLike: 'Summ',
        },
        {
          id: { in: [ProductFixtures.any.id] },
          store_id: { in: [ProductFixtures.any.storeId] },
          title: { contains: 'Summ', mode: 'insensitive' },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ProductFindFilters,
        expected: Prisma.ProductWhereInput,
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
