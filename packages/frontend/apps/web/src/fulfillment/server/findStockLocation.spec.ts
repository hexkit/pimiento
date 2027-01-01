import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type StockLocation } from '@pimiento/backend-http';

vitest.mock(import('./stockLocationHttpApi.ts'), () => ({
  searchStockLocations: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { findStockLocation } from './findStockLocation.ts';
import { searchStockLocations } from './stockLocationHttpApi.ts';

describe(findStockLocation, () => {
  describe('when called', () => {
    beforeAll(async () => {
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.anyPage,
      });

      await findStockLocation(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        StockLocationFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchStockLocations() with the id and a single item page', () => {
      expect(searchStockLocations).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        { ids: [StockLocationFixtures.any.id], page: 1, pageSize: 1 },
      );
    });
  });

  describe('when called, and searchStockLocations() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await findStockLocation(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        StockLocationFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and searchStockLocations() resolves an empty page', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: { ...StockLocationFixtures.anyPage, items: [] },
      });

      result = await findStockLocation(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        StockLocationFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a "stock-location-not-found" failure', () => {
      const expected: HttpApiResult<StockLocation> = {
        code: 'stock-location-not-found',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and searchStockLocations() resolves a page with the stock location', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchStockLocations as Mock<typeof searchStockLocations>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.anyPage,
      });

      result = await findStockLocation(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        StockLocationFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the stock location', () => {
      const expected: HttpApiResult<StockLocation> = {
        isSuccess: true,
        value: StockLocationFixtures.any,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
