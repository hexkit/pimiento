import { beforeAll, describe, expect, it } from 'vitest';

import { type User } from '@pimiento/backend-auth-user-grpc';
import { type User as HttpUser } from '@pimiento/backend-http';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { buildHttpUser } from './buildHttpUser.js';

describe(buildHttpUser, () => {
  describe('having a User with an OAuth identity', () => {
    let userFixture: User;

    beforeAll(() => {
      userFixture = UserFixtures.withOAuthIdentity;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpUser(userFixture);
      });

      it('should return an HttpUser with its OAuth identities', () => {
        const expected: HttpUser = {
          email: userFixture.email,
          emailVerified: true,
          id: userFixture.id,
          oauthIdentities: [
            {
              issuer: 'https://accounts.google.com',
              subject: '110169484474386276334',
            },
          ],
          passwordSet: false,
          roles: ['member'],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a User with roles admin and member', () => {
    let userFixture: User;

    beforeAll(() => {
      userFixture = UserFixtures.withRolesAdminAndMember;
    });

    describe('when called', () => {
      let result: HttpUser;

      beforeAll(() => {
        result = buildHttpUser(userFixture);
      });

      it('should return an HttpUser with the roles', () => {
        const expected: HttpUser = {
          email: userFixture.email,
          emailVerified: false,
          id: userFixture.id,
          oauthIdentities: [],
          passwordSet: true,
          roles: ['admin', 'member'],
        };

        expect(result).toStrictEqual(expected);
      });

      it('should return a copy of the roles', () => {
        expect(result.roles).not.toBe(userFixture.roles);
      });
    });
  });

  describe('having a User with a role the HTTP API does not know', () => {
    let userFixture: User;

    beforeAll(() => {
      userFixture = UserFixtures.withRolesMemberAndOwner;
    });

    describe('when called', () => {
      let result: HttpUser;

      beforeAll(() => {
        result = buildHttpUser(userFixture);
      });

      it('should return an HttpUser with only the known roles', () => {
        expect(result.roles).toStrictEqual(['member']);
      });
    });
  });

  describe('having no User', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpUser(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The auth service answered without a user'),
        );
      });
    });
  });
});
