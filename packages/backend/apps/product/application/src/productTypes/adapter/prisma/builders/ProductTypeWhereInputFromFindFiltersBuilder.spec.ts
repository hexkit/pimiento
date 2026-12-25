import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { ProductTypeFixtures } from '../../../application/fixtures/ProductTypeFixtures.js';
import { type ProductTypeFindFilters } from '../../../application/models/ProductTypeFindFilters.js';
import { ProductTypeWhereInputFromFindFiltersBuilder } from './ProductTypeWhereInputFromFindFiltersBuilder.js';

describe(ProductTypeWhereInputFromFindFiltersBuilder, () => {
  let builder: ProductTypeWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new ProductTypeWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, ProductTypeFindFilters, Prisma.ProductTypeWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [ProductTypeFixtures.any.id] },
        { id: { in: [ProductTypeFixtures.any.id] } },
      ],
      [
        'store ids',
        { storeIds: [ProductTypeFixtures.any.storeId] },
        { store_id: { in: [ProductTypeFixtures.any.storeId] } },
      ],
      [
        'a value with LIKE wildcards',
        { valueLike: '50%_off' },
        { value: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [ProductTypeFixtures.any.id],
          storeIds: [ProductTypeFixtures.any.storeId],
          valueLike: 'Shir',
        },
        {
          id: { in: [ProductTypeFixtures.any.id] },
          store_id: { in: [ProductTypeFixtures.any.storeId] },
          value: { contains: 'Shir', mode: 'insensitive' },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: ProductTypeFindFilters,
        expected: Prisma.ProductTypeWhereInput,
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
