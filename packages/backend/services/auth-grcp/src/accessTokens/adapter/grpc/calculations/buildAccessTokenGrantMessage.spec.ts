import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type AccessTokenGrant } from '@pimiento/backend-auth-application';
import { type AccessTokenGrant as AccessTokenGrantMessage } from '@pimiento/backend-auth-user-grpc';

import { buildUserMessage } from '../../../../users/adapter/grpc/calculations/buildUserMessage.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { buildAccessTokenGrantMessage } from './buildAccessTokenGrantMessage.js';

describe(buildAccessTokenGrantMessage, () => {
  describe('having an AccessTokenGrant', () => {
    let grantFixture: AccessTokenGrant;

    beforeAll(() => {
      grantFixture = AccessTokenFixtures.anyGrant;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildAccessTokenGrantMessage(grantFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an AccessTokenGrant message', () => {
        const expected: AccessTokenGrantMessage = {
          accessToken: grantFixture.accessToken,
          expiresAt: grantFixture.expiresAt,
          user: buildUserMessage(grantFixture.user),
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
