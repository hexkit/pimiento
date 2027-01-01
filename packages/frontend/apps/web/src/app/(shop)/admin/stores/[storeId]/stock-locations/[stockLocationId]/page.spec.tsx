import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/findStockLocation.ts'),
  () => ({
    findStockLocation: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts'),
  () => ({
    readFulfillmentAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/components/StockLocationOverview.tsx'),
  () => ({
    StockLocationOverview: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { StockLocationOverview } from '../../../../../../../fulfillment/components/StockLocationOverview.tsx';
import { StockLocationFixtures } from '../../../../../../../fulfillment/fixtures/StockLocationFixtures.ts';
import { findStockLocation } from '../../../../../../../fulfillment/server/findStockLocation.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import AdminStockLocationPage from './page.tsx';

describe(AdminStockLocationPage, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        findStockLocation as Mock<typeof findStockLocation>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: StockLocationFixtures.any,
      });
      (
        readFulfillmentAdministrationResult as Mock<
          typeof readFulfillmentAdministrationResult
        >
      ).mockReturnValueOnce(StockLocationFixtures.any);

      result = await AdminStockLocationPage({
        params: Promise.resolve({
          stockLocationId: StockLocationFixtures.any.id,
          storeId: StockLocationFixtures.any.storeId,
        }),
        searchParams: Promise.resolve({}),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call findStockLocation() with the store id and the stock location id', () => {
      expect(findStockLocation).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StockLocationFixtures.any.storeId,
        StockLocationFixtures.any.id,
      );
    });

    it('should call readFulfillmentAdministrationResult() with the result', () => {
      expect(
        readFulfillmentAdministrationResult,
      ).toHaveBeenCalledExactlyOnceWith({
        isSuccess: true,
        value: StockLocationFixtures.any,
      });
    });

    it('should render StockLocationOverview', () => {
      expect(result).toStrictEqual(
        <StockLocationOverview stockLocation={StockLocationFixtures.any} />,
      );
    });
  });
});
