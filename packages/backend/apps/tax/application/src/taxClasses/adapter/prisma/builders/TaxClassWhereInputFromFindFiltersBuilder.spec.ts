import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxClassFindFilters } from '../../../application/models/TaxClassFindFilters.js';
import { TaxClassWhereInputFromFindFiltersBuilder } from './TaxClassWhereInputFromFindFiltersBuilder.js';

describe(TaxClassWhereInputFromFindFiltersBuilder, () => {
  let taxClassWhereInputFromFindFiltersBuilder: TaxClassWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    taxClassWhereInputFromFindFiltersBuilder =
      new TaxClassWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, TaxClassFindFilters, Prisma.TaxClassWhereInput]>([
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
        filtersFixture: TaxClassFindFilters,
        expected: Prisma.TaxClassWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              taxClassWhereInputFromFindFiltersBuilder.build(filtersFixture);
          });

          it('should return the conditions', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
