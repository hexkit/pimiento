import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { PriceSetFixtures } from '../../../application/fixtures/PriceSetFixtures.js';
import { type PriceSetFindFilters } from '../../../application/models/PriceSetFindFilters.js';
import { PriceSetWhereInputFromFindFiltersBuilder } from './PriceSetWhereInputFromFindFiltersBuilder.js';

describe(PriceSetWhereInputFromFindFiltersBuilder, () => {
  let priceSetWhereInputFromFindFiltersBuilder: PriceSetWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    priceSetWhereInputFromFindFiltersBuilder =
      new PriceSetWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, PriceSetFindFilters, Prisma.PriceSetWhereInput]>([
      ['no filters', {}, {}],
      ['no ids', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: [PriceSetFixtures.any.id] },
        { id: { in: [PriceSetFixtures.any.id] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: PriceSetFindFilters,
        expected: Prisma.PriceSetWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              priceSetWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the where input', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
