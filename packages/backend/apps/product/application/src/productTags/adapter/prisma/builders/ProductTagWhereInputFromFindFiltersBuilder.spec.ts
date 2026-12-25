import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductTagFixtures } from '../../../application/fixtures/ProductTagFixtures.js';
import { type ProductTagFindFilters } from '../../../application/models/ProductTagFindFilters.js';
import { ProductTagWhereInputFromFindFiltersBuilder } from './ProductTagWhereInputFromFindFiltersBuilder.js';

describe(ProductTagWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductTagWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductTagWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, ProductTagFindFilters, Prisma.ProductTagWhereInput]>(
      [
        ['no filters', {}, {}],
        ['an empty id list', { ids: [] }, { id: { in: [] } }],
        [
          'ids',
          { ids: [ProductTagFixtures.any.id] },
          { id: { in: [ProductTagFixtures.any.id] } },
        ],
        [
          'store ids',
          { storeIds: [ProductTagFixtures.any.storeId] },
          { store_id: { in: [ProductTagFixtures.any.storeId] } },
        ],
        [
          'a value with LIKE wildcards',
          { valueLike: '50%_off' },
          { value: { contains: '50\\%\\_off', mode: 'insensitive' } },
        ],
        [
          'every filter',
          {
            ids: [ProductTagFixtures.any.id],
            storeIds: [ProductTagFixtures.any.storeId],
            valueLike: 'Summ',
          },
          {
            id: { in: [ProductTagFixtures.any.id] },
            store_id: { in: [ProductTagFixtures.any.storeId] },
            value: { contains: 'Summ', mode: 'insensitive' },
          },
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        filtersFixture: ProductTagFindFilters,
        expected: Prisma.ProductTagWhereInput,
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
