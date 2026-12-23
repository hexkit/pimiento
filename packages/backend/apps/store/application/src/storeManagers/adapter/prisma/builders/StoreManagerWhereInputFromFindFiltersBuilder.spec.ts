import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { StoreManagerFixtures } from '../../../application/fixtures/StoreManagerFixtures.js';
import { type StoreManagerFindFilters } from '../../../application/models/StoreManagerFindFilters.js';
import { StoreManagerWhereInputFromFindFiltersBuilder } from './StoreManagerWhereInputFromFindFiltersBuilder.js';

describe(StoreManagerWhereInputFromFindFiltersBuilder, () => {
  let builder: StoreManagerWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new StoreManagerWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, StoreManagerFindFilters, Prisma.StoreManagerWhereInput]
    >([
      ['no filters', {}, {}],
      [
        'store ids',
        { storeIds: [StoreManagerFixtures.any.storeId] },
        { store_id: { in: [StoreManagerFixtures.any.storeId] } },
      ],
      [
        'user ids',
        { userIds: [StoreManagerFixtures.any.userId] },
        { user_id: { in: [StoreManagerFixtures.any.userId] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: StoreManagerFindFilters,
        expected: Prisma.StoreManagerWhereInput,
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
