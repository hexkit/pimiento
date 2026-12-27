import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Store, type StorePage } from '@pimiento/backend-http';

vitest.mock(import('./storeHttpApi.ts'), () => ({
  searchStores: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { findAdministeredStore } from './findAdministeredStore.ts';
import { searchStores } from './storeHttpApi.ts';

describe(findAdministeredStore, () => {
  describe.each<[string, HttpApiResult<StorePage>, HttpApiResult<Store>]>([
    [
      'a failure',
      HttpApiResultFixtures.withCodeForbidden,
      HttpApiResultFixtures.withCodeForbidden,
    ],
    [
      'an empty page',
      { isSuccess: true, value: { ...StoreFixtures.anyPage, items: [] } },
      HttpApiResultFixtures.withCodeStoreNotFound,
    ],
    [
      'a page with the store',
      { isSuccess: true, value: StoreFixtures.anyPage },
      { isSuccess: true, value: StoreFixtures.any },
    ],
  ])(
    'when called, and searchStores() resolves %s',
    (
      _: string,
      storePageResultFixture: HttpApiResult<StorePage>,
      expected: HttpApiResult<Store>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (searchStores as Mock<typeof searchStores>).mockResolvedValueOnce(
          storePageResultFixture,
        );

        result = await findAdministeredStore(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchStores() with the id and a single item page', () => {
        expect(searchStores).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          { ids: [StoreFixtures.any.id], page: 1, pageSize: 1 },
        );
      });

      it('should return the expected result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
