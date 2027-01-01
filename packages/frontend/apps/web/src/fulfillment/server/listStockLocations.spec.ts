import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./stockLocationHttpApi.ts'), () => ({
  searchStockLocations: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { listStockLocations } from './listStockLocations.ts';
import { searchStockLocations } from './stockLocationHttpApi.ts';

describe(listStockLocations, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.anyPage,
      });

      result = await listStockLocations(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchStockLocations() with the store id and the largest page', () => {
      expect(searchStockLocations).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { page: 1, pageSize: 50 },
      );
    });

    it('should return the stock locations', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [StockLocationFixtures.any],
      });
    });
  });
});
