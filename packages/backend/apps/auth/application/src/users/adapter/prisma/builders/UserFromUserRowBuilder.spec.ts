import { beforeAll, describe, expect, it } from 'vitest';

import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { type UserWithCredentialVersion } from '../../../domain/models/UserWithCredentialVersion.js';
import { type UserRow } from '../models/UserRow.js';
import { UserFromUserRowBuilder } from './UserFromUserRowBuilder.js';

const USER_ROW_FIXTURE: UserRow = {
  created_at: new Date('2026-12-09T00:00:00.000Z'),
  credentialVersion: UserFixtures.any.credentialVersion,
  email: UserFixtures.any.email,
  emailVerified: UserFixtures.any.emailVerified,
  id: UserFixtures.any.id,
  oauthIdentities: [
    {
      id: UserFixtures.anyIdentityId,
      issuer: UserFixtures.anyIssuer,
      subject: UserFixtures.anySubject,
      userId: UserFixtures.any.id,
    },
  ],
  passwordCredential: null,
  roles: ['admin', 'member'],
  updated_at: new Date('2026-12-09T00:00:00.000Z'),
};

const USER_FIXTURE: UserWithCredentialVersion = {
  credentialVersion: UserFixtures.any.credentialVersion,
  email: UserFixtures.any.email,
  emailVerified: UserFixtures.any.emailVerified,
  id: UserFixtures.any.id,
  oauthIdentities: [
    {
      id: UserFixtures.anyIdentityId,
      issuer: UserFixtures.anyIssuer,
      subject: UserFixtures.anySubject,
    },
  ],
  passwordSet: false,
  roles: UserFixtures.withRolesAdminAndMember,
};

describe(UserFromUserRowBuilder, () => {
  let userFromUserRowBuilder: UserFromUserRowBuilder;

  beforeAll(() => {
    userFromUserRowBuilder = new UserFromUserRowBuilder();
  });

  describe('.build', () => {
    describe.each<[string, UserRow, UserWithCredentialVersion]>([
      ['no password credential', USER_ROW_FIXTURE, USER_FIXTURE],
      [
        'a password credential',
        {
          ...USER_ROW_FIXTURE,
          passwordCredential: {
            passwordHash: UserFixtures.anyPasswordHash,
            userId: UserFixtures.any.id,
          },
        },
        { ...USER_FIXTURE, passwordSet: true },
      ],
    ])(
      'having a row with %s',
      (
        _: string,
        rowFixture: UserRow,
        expectedUser: UserWithCredentialVersion,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = userFromUserRowBuilder.build(rowFixture);
          });

          it('should return the user', () => {
            expect(result).toStrictEqual(expectedUser);
          });
        });
      },
    );
  });
});
