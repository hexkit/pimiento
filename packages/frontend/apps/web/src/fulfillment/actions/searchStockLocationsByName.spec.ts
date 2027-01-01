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
vitest.mock(import('../server/stockLocationHttpApi.ts'), () => ({
  searchStockLocations: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { searchStockLocations } from '../server/stockLocationHttpApi.ts';
import { searchStockLocationsByName } from './searchStockLocationsByName.ts';

describe(searchStockLocationsByName, () => {
  describe('when called, and runWithSessionToken() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await searchStockLocationsByName(StoreFixtures.any.id, 'Home');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and runWithSessionToken() resolves a page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.anyPage,
      });

      result = await searchStockLocationsByName(StoreFixtures.any.id, 'Home');
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchStockLocations() with the first 5 matches of the store', () => {
      expect(searchStockLocations).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { nameLike: 'Home', page: 1, pageSize: 5 },
      );
    });

    it('should return the stock locations', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: StockLocationFixtures.anyPage.items,
      });
    });
  });
});
