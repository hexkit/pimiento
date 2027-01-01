import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { type UserEntityRefFindFilters } from '../../../application/models/UserEntityRefFindFilters.js';
import { UserEntityRefWhereInputFromFindFiltersBuilder } from './UserEntityRefWhereInputFromFindFiltersBuilder.js';

describe(UserEntityRefWhereInputFromFindFiltersBuilder, () => {
  let builder: UserEntityRefWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new UserEntityRefWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [string, UserEntityRefFindFilters, Prisma.UserEntityRefWhereInput]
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
        filtersFixture: UserEntityRefFindFilters,
        expected: Prisma.UserEntityRefWhereInput,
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
