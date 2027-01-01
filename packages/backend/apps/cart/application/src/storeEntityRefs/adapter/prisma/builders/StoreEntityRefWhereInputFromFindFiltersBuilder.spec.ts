import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type StoreEntityRefFindFilters } from '../../../application/models/StoreEntityRefFindFilters.js';
import { StoreEntityRefWhereInputFromFindFiltersBuilder } from './StoreEntityRefWhereInputFromFindFiltersBuilder.js';

describe(StoreEntityRefWhereInputFromFindFiltersBuilder, () => {
  let builder: StoreEntityRefWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new StoreEntityRefWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, StoreEntityRefFindFilters, Prisma.StoreEntityRefWhereInput]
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
        filtersFixture: StoreEntityRefFindFilters,
        expected: Prisma.StoreEntityRefWhereInput,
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
