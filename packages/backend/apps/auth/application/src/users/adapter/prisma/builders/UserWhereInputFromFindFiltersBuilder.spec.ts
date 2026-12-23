import { beforeAll, describe, expect, it } from 'vitest';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { type UserFindFilters } from '../../../application/models/UserFindFilters.js';
import { UserWhereInputFromFindFiltersBuilder } from './UserWhereInputFromFindFiltersBuilder.js';

describe(UserWhereInputFromFindFiltersBuilder, () => {
  let builder: UserWhereInputFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new UserWhereInputFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, UserFindFilters, Prisma.UserWhereInput]>([
      ['no filters', {}, { AND: [] }],
      ['an empty id list', { ids: [] }, { AND: [{ id: { in: [] } }] }],
      [
        'an email and ids',
        { email: UserFixtures.any.email, ids: [UserFixtures.any.id] },
        {
          AND: [
            { email: UserFixtures.any.email },
            { id: { in: [UserFixtures.any.id] } },
          ],
        },
      ],
      [
        'an emailLike with LIKE special characters',
        { emailLike: 'j_smith%' },
        { AND: [{ email: { contains: 'j\\_smith\\%' } }] },
      ],
      [
        'an email and an emailLike',
        { email: UserFixtures.any.email, emailLike: 'smith' },
        {
          AND: [
            { email: UserFixtures.any.email },
            { email: { contains: 'smith' } },
          ],
        },
      ],
      [
        'an OAuth identity',
        {
          oauthIdentity: {
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          },
        },
        {
          AND: [
            {
              oauthIdentities: {
                some: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            },
          ],
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: UserFindFilters,
        expected: Prisma.UserWhereInput,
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
