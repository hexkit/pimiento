import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { FulfillmentSetFixtures } from '../../../application/fixtures/FulfillmentSetFixtures.js';
import { type FulfillmentSetFindFilters } from '../../../application/models/FulfillmentSetFindFilters.js';
import { FulfillmentSetWhereInputFromFindFiltersBuilder } from './FulfillmentSetWhereInputFromFindFiltersBuilder.js';

describe(FulfillmentSetWhereInputFromFindFiltersBuilder, () => {
  let builder: FulfillmentSetWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new FulfillmentSetWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, FulfillmentSetFindFilters, Prisma.FulfillmentSetWhereInput]
    >([
      ['no filters', {}, {}],
      ['an empty id list', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [FulfillmentSetFixtures.any.id] },
        { id: { in: [FulfillmentSetFixtures.any.id] } },
      ],
      [
        'stock location ids',
        { stockLocationIds: [FulfillmentSetFixtures.any.stockLocationId] },
        {
          stock_location_id: {
            in: [FulfillmentSetFixtures.any.stockLocationId],
          },
        },
      ],
      [
        'store ids',
        { storeIds: [FulfillmentSetFixtures.any.storeId] },
        { store_id: { in: [FulfillmentSetFixtures.any.storeId] } },
      ],
      [
        'a name with LIKE wildcards',
        { nameLike: '50%_off' },
        { name: { contains: '50\\%\\_off', mode: 'insensitive' } },
      ],
      [
        'every filter',
        {
          ids: [FulfillmentSetFixtures.any.id],
          nameLike: 'Pick',
          stockLocationIds: [FulfillmentSetFixtures.any.stockLocationId],
          storeIds: [FulfillmentSetFixtures.any.storeId],
        },
        {
          id: { in: [FulfillmentSetFixtures.any.id] },
          name: { contains: 'Pick', mode: 'insensitive' },
          stock_location_id: {
            in: [FulfillmentSetFixtures.any.stockLocationId],
          },
          store_id: { in: [FulfillmentSetFixtures.any.storeId] },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: FulfillmentSetFindFilters,
        expected: Prisma.FulfillmentSetWhereInput,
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
