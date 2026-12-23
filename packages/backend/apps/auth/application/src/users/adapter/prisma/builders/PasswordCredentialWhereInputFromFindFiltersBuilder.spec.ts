import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { type PasswordCredentialFindFilters } from '../../../application/models/PasswordCredentialFindFilters.js';
import { PasswordCredentialWhereInputFromFindFiltersBuilder } from './PasswordCredentialWhereInputFromFindFiltersBuilder.js';

describe(PasswordCredentialWhereInputFromFindFiltersBuilder, () => {
  let builder: PasswordCredentialWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new PasswordCredentialWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<
      [
        string,
        PasswordCredentialFindFilters,
        Prisma.PasswordCredentialWhereInput,
      ]
    >([
      [
        'a user email',
        { userEmail: UserFixtures.any.email },
        { user: { email: UserFixtures.any.email } },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: PasswordCredentialFindFilters,
        expected: Prisma.PasswordCredentialWhereInput,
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
