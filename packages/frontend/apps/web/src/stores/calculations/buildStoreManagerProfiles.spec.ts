import { beforeAll, describe, expect, it } from 'vitest';

import { type StoreManager, type User } from '@pimiento/backend-http';

import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type StoreManagerProfile } from '../models/StoreManagerProfile.ts';
import { buildStoreManagerProfiles } from './buildStoreManagerProfiles.ts';

describe(buildStoreManagerProfiles, () => {
  describe('having managers, and users for some of them', () => {
    let managersFixture: StoreManager[];
    let usersFixture: User[];

    beforeAll(() => {
      managersFixture = [
        { userId: UserFixtures.withRolesAdmin.id },
        { userId: UserFixtures.any.id },
      ];
      usersFixture = [UserFixtures.any];
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildStoreManagerProfiles(managersFixture, usersFixture);
      });

      it('should return a profile per manager, in the manager order', () => {
        const expected: StoreManagerProfile[] = [
          { email: undefined, userId: UserFixtures.withRolesAdmin.id },
          { email: UserFixtures.any.email, userId: UserFixtures.any.id },
        ];

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
