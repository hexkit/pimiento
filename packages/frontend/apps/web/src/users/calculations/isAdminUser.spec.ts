import { beforeAll, describe, expect, it } from 'vitest';

import { type User } from '@pimiento/backend-http';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { isAdminUser } from './isAdminUser.ts';

describe(isAdminUser, () => {
  describe.each<[string, User, boolean]>([
    ['an admin user', UserFixtures.withRolesAdmin, true],
    ['a member user', UserFixtures.any, false],
  ])('having %s', (_: string, userFixture: User, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isAdminUser(userFixture);
      });

      it('should return the expected result', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
