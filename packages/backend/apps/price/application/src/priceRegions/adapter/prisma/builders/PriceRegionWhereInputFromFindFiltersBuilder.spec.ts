import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { PriceRegionFixtures } from '../../../application/fixtures/PriceRegionFixtures.js';
import { type PriceRegionFindFilters } from '../../../application/models/PriceRegionFindFilters.js';
import { PriceRegionWhereInputFromFindFiltersBuilder } from './PriceRegionWhereInputFromFindFiltersBuilder.js';

describe(PriceRegionWhereInputFromFindFiltersBuilder, () => {
  let priceRegionWhereInputFromFindFiltersBuilder: PriceRegionWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    priceRegionWhereInputFromFindFiltersBuilder =
      new PriceRegionWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, PriceRegionFindFilters, Prisma.PriceRegionWhereInput]
    >([
      ['no filters', {}, {}],
      ['no ids', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [PriceRegionFixtures.any.id] },
        { id: { in: [PriceRegionFixtures.any.id] } },
      ],
      ['no store ids', { storeIds: [] }, { store_id: { in: [] } }],
      [
        'store ids',
        { storeIds: [PriceRegionFixtures.any.storeId] },
        { store_id: { in: [PriceRegionFixtures.any.storeId] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: PriceRegionFindFilters,
        expected: Prisma.PriceRegionWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              priceRegionWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
