import { beforeAll, describe, expect, it } from 'vitest';

import { type AccessTokenGrant } from '@pimiento/backend-auth-user-grpc';
import { type Authentication as HttpAuthentication } from '@pimiento/backend-http';

import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { buildHttpAuthentication } from './buildHttpAuthentication.js';
import { buildHttpUser } from './buildHttpUser.js';

describe(buildHttpAuthentication, () => {
  describe('having a grant', () => {
    let grantFixture: AccessTokenGrant;

    beforeAll(() => {
      grantFixture = AccessTokenFixtures.anyGrant;
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpAuthentication(grantFixture);
      });

      it('should return the token, the ISO expiry, and the HttpUser', () => {
        const expected: HttpAuthentication = {
          accessToken: grantFixture.accessToken,
          expiresAt: '2026-12-22T12:00:00.000Z',
          user: buildHttpUser(grantFixture.user),
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe.each<[string, AccessTokenGrant | undefined]>([
    ['no grant', undefined],
    ['a grant without expiry', AccessTokenFixtures.anyGrantWithoutExpiry],
  ])('having %s', (_: string, grantFixture: AccessTokenGrant | undefined) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpAuthentication(grantFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The auth service answered without an access token grant'),
        );
      });
    });
  });
});
