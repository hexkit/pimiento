import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxFindFilters } from '../../../application/models/TaxFindFilters.js';
import { TaxWhereInputFromFindFiltersBuilder } from './TaxWhereInputFromFindFiltersBuilder.js';

describe(TaxWhereInputFromFindFiltersBuilder, () => {
  let taxWhereInputFromFindFiltersBuilder: TaxWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    taxWhereInputFromFindFiltersBuilder =
      new TaxWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, TaxFindFilters, Prisma.TaxWhereInput]>([
      ['no filters', {}, {}],
      ['ids', { ids: ['id'] }, { id: { in: ['id'] } }],
      [
        'a name with LIKE special characters',
        { nameLike: '100%' },
        { name: { contains: '100\\%', mode: 'insensitive' } },
      ],
      ['store ids', { storeIds: ['id'] }, { store_id: { in: ['id'] } }],
      ['taxZoneIds', { taxZoneIds: ['id'] }, { tax_zone_id: { in: ['id'] } }],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: TaxFindFilters,
        expected: Prisma.TaxWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = taxWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the conditions', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
