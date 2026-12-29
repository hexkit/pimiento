import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxRequirementFindFilters } from '../../../application/models/TaxRequirementFindFilters.js';
import { TaxRequirementWhereInputFromFindFiltersBuilder } from './TaxRequirementWhereInputFromFindFiltersBuilder.js';

describe(TaxRequirementWhereInputFromFindFiltersBuilder, () => {
  let taxRequirementWhereInputFromFindFiltersBuilder: TaxRequirementWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    taxRequirementWhereInputFromFindFiltersBuilder =
      new TaxRequirementWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, TaxRequirementFindFilters, Prisma.TaxRequirementWhereInput]
    >([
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
        filtersFixture: TaxRequirementFindFilters,
        expected: Prisma.TaxRequirementWhereInput,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result =
              taxRequirementWhereInputFromFindFiltersBuilder.build(
                filtersFixture,
              );
          });

          it('should return the conditions', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
