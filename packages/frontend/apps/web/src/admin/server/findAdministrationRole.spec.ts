import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../../stores/server/storeHttpApi.ts'), () => ({
  searchStores: vitest.fn(),
}));

import { type StorePage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchStores } from '../../stores/server/storeHttpApi.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type AdministrationRole } from '../models/AdministrationRole.ts';
import { findAdministrationRole } from './findAdministrationRole.ts';

describe(findAdministrationRole, () => {
  describe('having an admin user', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findAdministrationRole(UserFixtures.withRolesAdmin);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return the "admin" role', () => {
        const expected: HttpApiResult<AdministrationRole> = {
          isSuccess: true,
          value: 'admin',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a member user', () => {
    describe.each<
      [
        string,
        HttpApiResult<StorePage>,
        HttpApiResult<AdministrationRole | undefined>,
      ]
    >([
      [
        'a page with a store',
        { isSuccess: true, value: StoreFixtures.anyPage },
        { isSuccess: true, value: 'store-manager' },
      ],
      [
        'an empty page',
        { isSuccess: true, value: { ...StoreFixtures.anyPage, items: [] } },
        { isSuccess: true, value: undefined },
      ],
      [
        'a "forbidden" failure',
        HttpApiResultFixtures.withCodeForbidden,
        { isSuccess: true, value: undefined },
      ],
      [
        'another failure',
        HttpApiResultFixtures.anyFailure,
        HttpApiResultFixtures.anyFailure,
      ],
    ])(
      'when called, and searchStores() resolves %s',
      (
        _: string,
        storePageResultFixture: HttpApiResult<StorePage>,
        expected: HttpApiResult<AdministrationRole | undefined>,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          (
            runWithSessionToken as Mock<typeof runWithSessionToken>
          ).mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
          (searchStores as Mock<typeof searchStores>).mockResolvedValueOnce(
            storePageResultFixture,
          );

          result = await findAdministrationRole(UserFixtures.any);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchStores() with the session token and a single item page', () => {
          expect(searchStores).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            { page: 1, pageSize: 1 },
          );
        });

        it('should return the expected result', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
