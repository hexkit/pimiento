import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxClassEntityRefFindFilters } from '../../../application/models/TaxClassEntityRefFindFilters.js';
import { TaxClassEntityRefWhereInputFromFindFiltersBuilder } from './TaxClassEntityRefWhereInputFromFindFiltersBuilder.js';

describe(TaxClassEntityRefWhereInputFromFindFiltersBuilder, () => {
  let builder: TaxClassEntityRefWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new TaxClassEntityRefWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, TaxClassEntityRefFindFilters, Prisma.TaxClassEntityRefWhereInput]
    >([
      ['no ids', { ids: [] }, { id: { in: [] } }],
      [
        'ids',
        { ids: ['10000000-0000-4000-8000-000000000001'] },
        { id: { in: ['10000000-0000-4000-8000-000000000001'] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: TaxClassEntityRefFindFilters,
        expected: Prisma.TaxClassEntityRefWhereInput,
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
