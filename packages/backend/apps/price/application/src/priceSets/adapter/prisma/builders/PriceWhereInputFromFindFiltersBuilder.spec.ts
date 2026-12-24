import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { PriceSetFixtures } from '../../../application/fixtures/PriceSetFixtures.js';
import { type PriceFindFilters } from '../../../application/models/PriceFindFilters.js';
import { PriceWhereInputFromFindFiltersBuilder } from './PriceWhereInputFromFindFiltersBuilder.js';

describe(PriceWhereInputFromFindFiltersBuilder, () => {
  let priceWhereInputFromFindFiltersBuilder: PriceWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    priceWhereInputFromFindFiltersBuilder =
      new PriceWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, PriceFindFilters, Prisma.PriceWhereInput]>([
      ['no filters', {}, {}],
      ['no price set ids', { priceSetIds: [] }, { price_set_id: { in: [] } }],
      [
        'price set ids',
        { priceSetIds: [PriceSetFixtures.any.id] },
        { price_set_id: { in: [PriceSetFixtures.any.id] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: PriceFindFilters,
        expected: Prisma.PriceWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              priceWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
