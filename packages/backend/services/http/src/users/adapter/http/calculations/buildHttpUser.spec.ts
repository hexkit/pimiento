import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type UserWithEmailVerification } from '@pimiento/backend-auth-application';
import { type User as HttpUser } from '@pimiento/backend-http';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { buildHttpUser } from './buildHttpUser.js';

describe(buildHttpUser, () => {
  describe('having a User with an OAuth identity', () => {
    let userFixture: UserWithEmailVerification;

    beforeAll(() => {
      userFixture = UserFixtures.withOAuthIdentity;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpUser(userFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an HttpUser without identity ids', () => {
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
          roles: [...userFixture.roles],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a User with roles admin and member', () => {
    let userFixture: UserWithEmailVerification;

    beforeAll(() => {
      userFixture = UserFixtures.withRolesAdminAndMember;
    });

    describe('when called', () => {
      let result: HttpUser;

      beforeAll(() => {
        result = buildHttpUser(userFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an HttpUser with the roles', () => {
        const expected: HttpUser = {
          email: userFixture.email,
          emailVerified: false,
          id: userFixture.id,
          oauthIdentities: [],
          passwordSet: true,
          roles: [...userFixture.roles],
        };

        expect(result).toStrictEqual(expected);
      });

      it('should return a copy of the roles', () => {
        expect(result.roles).not.toBe(userFixture.roles);
      });
    });
  });
});
