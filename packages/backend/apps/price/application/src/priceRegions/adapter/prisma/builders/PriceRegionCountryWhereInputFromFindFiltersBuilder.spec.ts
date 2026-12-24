import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { PriceRegionFixtures } from '../../../application/fixtures/PriceRegionFixtures.js';
import { type PriceRegionCountryFindFilters } from '../../../application/models/PriceRegionCountryFindFilters.js';
import { PriceRegionCountryWhereInputFromFindFiltersBuilder } from './PriceRegionCountryWhereInputFromFindFiltersBuilder.js';

describe(PriceRegionCountryWhereInputFromFindFiltersBuilder, () => {
  let priceRegionCountryWhereInputFromFindFiltersBuilder: PriceRegionCountryWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    priceRegionCountryWhereInputFromFindFiltersBuilder =
      new PriceRegionCountryWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [
        string,
        PriceRegionCountryFindFilters,
        Prisma.PriceRegionCountryWhereInput,
      ]
    >([
      ['no filters', {}, {}],
      ['no region ids', { regionIds: [] }, { region_id: { in: [] } }],
      [
        'region ids',
        { regionIds: [PriceRegionFixtures.any.id] },
        { region_id: { in: [PriceRegionFixtures.any.id] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: PriceRegionCountryFindFilters,
        expected: Prisma.PriceRegionCountryWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              priceRegionCountryWhereInputFromFindFiltersBuilder.build(
                filtersFixture,
              );
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
