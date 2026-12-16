import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type UserWithEmailVerification } from '@pimiento/backend-auth-application';
import { type User as UserMessage } from '@pimiento/backend-auth-user-grpc';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { buildUserMessage } from './buildUserMessage.js';

describe(buildUserMessage, () => {
  describe('having a User with an OAuth identity', () => {
    let userFixture: UserWithEmailVerification;

    beforeAll(() => {
      userFixture = UserFixtures.withOAuthIdentity;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildUserMessage(userFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return a User message without identity ids', () => {
        const expected: UserMessage = {
          email: userFixture.email,
          emailVerified: true,
          id: userFixture.id,
          identities: [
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
    let userFixture: UserWithEmailVerification;

    beforeAll(() => {
      userFixture = UserFixtures.withRolesAdminAndMember;
    });

    describe('when called', () => {
      let result: UserMessage;

      beforeAll(() => {
        result = buildUserMessage(userFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return a User message with the roles', () => {
        const expected: UserMessage = {
          email: userFixture.email,
          emailVerified: false,
          id: userFixture.id,
          identities: [],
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
});
