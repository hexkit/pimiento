import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  redirect: vitest.fn<() => never>(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/storeHttpApi.ts'), () => ({
  deleteStore: vitest.fn(),
  searchStores: vitest.fn(),
}));

import { type StorePage } from '@pimiento/backend-http';
import { redirect } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import {
  deleteStore as deleteStoreInHttpApi,
  searchStores,
} from '../server/storeHttpApi.ts';
import { deleteStore } from './deleteStore.ts';

const PREVIOUS_STATE_FIXTURE: StoreChangeState = { failureCode: undefined };

function buildFormData(): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', StoreFixtures.any.id);

  return formData;
}

describe(deleteStore, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeStoreNotFound);

      result = await deleteStore(PREVIOUS_STATE_FIXTURE, buildFormData());
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call redirect()', () => {
      expect(redirect).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      const expected: StoreChangeState = { failureCode: 'store-not-found' };

      expect(result).toStrictEqual(expected);
    });
  });

  describe.each<[string, HttpApiResult<StorePage>, string]>([
    [
      'a page',
      { isSuccess: true, value: StoreFixtures.anyPage },
      '/admin/stores',
    ],
    [
      'a "forbidden" failure',
      HttpApiResultFixtures.withCodeForbidden,
      '/account',
    ],
    ['another failure', HttpApiResultFixtures.anyFailure, '/admin/stores'],
  ])(
    'when called, and the store is deleted, and searchStores() resolves %s',
    (
      _: string,
      storePageResultFixture: HttpApiResult<StorePage>,
      expectedPath: string,
    ) => {
      beforeAll(async () => {
        (runWithSessionToken as Mock<typeof runWithSessionToken>)
          .mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          )
          .mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
        (
          deleteStoreInHttpApi as Mock<typeof deleteStoreInHttpApi>
        ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);
        (searchStores as Mock<typeof searchStores>).mockResolvedValueOnce(
          storePageResultFixture,
        );

        await deleteStore(PREVIOUS_STATE_FIXTURE, buildFormData());
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call deleteStore() in the HTTP API with the session token and the store id', () => {
        expect(deleteStoreInHttpApi).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      it('should call searchStores() with the session token and a single item page', () => {
        expect(searchStores).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          { page: 1, pageSize: 1 },
        );
      });

      it('should call redirect()', () => {
        expect(redirect).toHaveBeenCalledExactlyOnceWith(expectedPath);
      });
    },
  );
});
