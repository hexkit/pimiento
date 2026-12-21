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
vitest.mock(import('../server/storeHttpApi.ts'), () => ({
  searchStores: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { searchStores } from '../server/storeHttpApi.ts';
import { searchStoresByName } from './searchStoresByName.ts';

describe(searchStoresByName, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withCodeForbidden);

      result = await searchStoresByName('market');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withCodeForbidden);
    });
  });

  describe('when called, and runWithSessionToken() resolves a store page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (searchStores as Mock<typeof searchStores>).mockResolvedValueOnce({
        isSuccess: true,
        value: StoreFixtures.anyPage,
      });

      result = await searchStoresByName('market');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchStores() for the first 5 stores matching the name', () => {
      expect(searchStores).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        { nameLike: 'market', page: 1, pageSize: 5 },
      );
    });

    it('should return the stores', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StoreFixtures.anyPage.items,
      });
    });
  });
});
