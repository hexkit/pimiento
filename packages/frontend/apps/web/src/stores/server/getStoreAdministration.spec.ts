import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./findAdministeredStore.ts'), () => ({
  findAdministeredStore: vitest.fn(),
}));
vitest.mock(import('./storeHttpApi.ts'), () => ({
  listStoreManagers: vitest.fn(),
}));
vitest.mock(import('../../users/server/userSearchHttpApi.ts'), () => ({
  searchUsersByIds: vitest.fn(),
}));

import { type Store, type StoreManager } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { searchUsersByIds } from '../../users/server/userSearchHttpApi.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreAdministration } from '../models/StoreAdministration.ts';
import { findAdministeredStore } from './findAdministeredStore.ts';
import { getStoreAdministration } from './getStoreAdministration.ts';
import { listStoreManagers } from './storeHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

function arrangeStore(managers: StoreManager[]): void {
  (
    findAdministeredStore as Mock<typeof findAdministeredStore>
  ).mockResolvedValueOnce({
    isSuccess: true,
    value: StoreFixtures.any,
  });
  (listStoreManagers as Mock<typeof listStoreManagers>).mockResolvedValueOnce({
    isSuccess: true,
    value: { managers },
  });
}

describe(getStoreAdministration, () => {
  describe('having an admin', () => {
    describe('when called, and findAdministeredStore() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          findAdministeredStore as Mock<typeof findAdministeredStore>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeStoreNotFound);
        (
          listStoreManagers as Mock<typeof listStoreManagers>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeStoreNotFound);

        result = await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(
          HttpApiResultFixtures.withCodeStoreNotFound,
        );
      });
    });

    describe('when called, and listStoreManagers() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          findAdministeredStore as Mock<typeof findAdministeredStore>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: StoreFixtures.any,
        });
        (
          listStoreManagers as Mock<typeof listStoreManagers>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeForbidden);

        result = await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call searchUsersByIds()', () => {
        expect(searchUsersByIds).not.toHaveBeenCalled();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.withCodeForbidden);
      });
    });

    describe('when called, and the store has no managers', () => {
      let result: unknown;

      beforeAll(async () => {
        arrangeStore([]);

        result = await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call findAdministeredStore() and listStoreManagers()', () => {
        expect(findAdministeredStore).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
        );
        expect(listStoreManagers).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
        );
      });

      it('should not call searchUsersByIds()', () => {
        expect(searchUsersByIds).not.toHaveBeenCalled();
      });

      it('should return the store without managers', () => {
        const expected: HttpApiResult<StoreAdministration> = {
          isSuccess: true,
          value: { managers: [], store: StoreFixtures.any },
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and searchUsersByIds() resolves the users', () => {
      let result: unknown;

      beforeAll(async () => {
        arrangeStore(StoreFixtures.anyManagerList.managers);
        (
          searchUsersByIds as Mock<typeof searchUsersByIds>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: { items: [UserFixtures.any], page: 1, pageSize: 1 },
        });

        result = await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchUsersByIds() with the manager ids', () => {
        expect(searchUsersByIds).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          [UserFixtures.any.id],
        );
      });

      it('should return the store with its manager profiles', () => {
        const expected: HttpApiResult<StoreAdministration> = {
          isSuccess: true,
          value: StoreFixtures.anyAdministration,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and the store has more managers than one user search reads', () => {
      let managersFixture: StoreManager[];

      beforeAll(async () => {
        managersFixture = Array.from(
          { length: 51 },
          (_: unknown, index: number): StoreManager => ({
            userId: `user-${String(index)}`,
          }),
        );

        arrangeStore(managersFixture);
        (searchUsersByIds as Mock<typeof searchUsersByIds>)
          .mockResolvedValueOnce({
            isSuccess: true,
            value: { items: [], page: 1, pageSize: 50 },
          })
          .mockResolvedValueOnce({
            isSuccess: true,
            value: { items: [], page: 1, pageSize: 1 },
          });

        await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchUsersByIds() once per 50 managers', () => {
        expect(searchUsersByIds).toHaveBeenCalledTimes(2);
        expect(
          (searchUsersByIds as Mock<typeof searchUsersByIds>).mock
            .calls[1]?.[1],
        ).toStrictEqual(['user-50']);
      });
    });

    describe('when called, and searchUsersByIds() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        arrangeStore(StoreFixtures.anyManagerList.managers);
        (
          searchUsersByIds as Mock<typeof searchUsersByIds>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await getStoreAdministration(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          true,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
      });
    });
  });

  describe('having a user who is not an admin', () => {
    describe.each<
      [string, HttpApiResult<Store>, HttpApiResult<StoreAdministration>]
    >([
      [
        'a store',
        { isSuccess: true, value: StoreFixtures.any },
        {
          isSuccess: true,
          value: { managers: undefined, store: StoreFixtures.any },
        },
      ],
      [
        'a failure',
        HttpApiResultFixtures.withCodeStoreNotFound,
        HttpApiResultFixtures.withCodeStoreNotFound,
      ],
    ])(
      'when called, and findAdministeredStore() resolves %s',
      (
        _: string,
        storeResultFixture: HttpApiResult<Store>,
        expected: HttpApiResult<StoreAdministration>,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          (
            findAdministeredStore as Mock<typeof findAdministeredStore>
          ).mockResolvedValueOnce(storeResultFixture);

          result = await getStoreAdministration(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            false,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call findAdministeredStore()', () => {
          expect(findAdministeredStore).toHaveBeenCalledExactlyOnceWith(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
          );
        });

        it('should not read the managers', () => {
          expect(listStoreManagers).not.toHaveBeenCalled();
          expect(searchUsersByIds).not.toHaveBeenCalled();
        });

        it('should return the expected result', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
