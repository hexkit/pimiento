import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxZoneFindFilters } from '../../../application/models/TaxZoneFindFilters.js';
import { TaxZoneWhereInputFromFindFiltersBuilder } from './TaxZoneWhereInputFromFindFiltersBuilder.js';

describe(TaxZoneWhereInputFromFindFiltersBuilder, () => {
  let taxZoneWhereInputFromFindFiltersBuilder: TaxZoneWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    taxZoneWhereInputFromFindFiltersBuilder =
      new TaxZoneWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, TaxZoneFindFilters, Prisma.TaxZoneWhereInput]>([
      ['no filters', {}, {}],
      ['ids', { ids: ['id'] }, { id: { in: ['id'] } }],
      [
        'a name with LIKE special characters',
        { nameLike: '100%' },
        { name: { contains: '100\\%', mode: 'insensitive' } },
      ],
      ['store ids', { storeIds: ['id'] }, { store_id: { in: ['id'] } }],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: TaxZoneFindFilters,
        expected: Prisma.TaxZoneWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              taxZoneWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the conditions', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
