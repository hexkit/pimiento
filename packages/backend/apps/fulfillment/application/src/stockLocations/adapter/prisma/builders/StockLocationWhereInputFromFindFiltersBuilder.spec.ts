import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { StockLocationFixtures } from '../../../application/fixtures/StockLocationFixtures.js';
import { type StockLocationFindFilters } from '../../../application/models/StockLocationFindFilters.js';
import { StockLocationWhereInputFromFindFiltersBuilder } from './StockLocationWhereInputFromFindFiltersBuilder.js';

describe(StockLocationWhereInputFromFindFiltersBuilder, () => {
  let builder: StockLocationWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new StockLocationWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, StockLocationFindFilters, Prisma.StockLocationWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [StockLocationFixtures.any.id] },
        { id: { in: [StockLocationFixtures.any.id] } },
      ],
      [
        'store ids',
        { storeIds: [StockLocationFixtures.any.storeId] },
        { store_id: { in: [StockLocationFixtures.any.storeId] } },
      ],
      [
        'a name with LIKE wildcards',
        { nameLike: '50%_off' },
        { name: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [StockLocationFixtures.any.id],
          nameLike: 'Frag',
          storeIds: [StockLocationFixtures.any.storeId],
        },
        {
          id: { in: [StockLocationFixtures.any.id] },
          name: { contains: 'Frag', mode: 'insensitive' },
          store_id: { in: [StockLocationFixtures.any.storeId] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: StockLocationFindFilters,
        expected: Prisma.StockLocationWhereInput,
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
