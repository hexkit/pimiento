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
  import('../../../../../../../fulfillment/server/findFulfillmentSet.ts'),
  () => ({
    findFulfillmentSet: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/listStockLocations.ts'),
  () => ({
    listStockLocations: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/serviceZoneHttpApi.ts'),
  () => ({
    searchServiceZones: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts'),
  () => ({
    readFulfillmentAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../../fulfillment/components/ServiceZoneDirectory.tsx'),
  () => ({
    ServiceZoneDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { ServiceZoneDirectory } from '../../../../../../../fulfillment/components/ServiceZoneDirectory.tsx';
import { FulfillmentSetFixtures } from '../../../../../../../fulfillment/fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../../../../../../../fulfillment/fixtures/ServiceZoneFixtures.ts';
import { StockLocationFixtures } from '../../../../../../../fulfillment/fixtures/StockLocationFixtures.ts';
import { findFulfillmentSet } from '../../../../../../../fulfillment/server/findFulfillmentSet.ts';
import { listStockLocations } from '../../../../../../../fulfillment/server/listStockLocations.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { searchServiceZones } from '../../../../../../../fulfillment/server/serviceZoneHttpApi.ts';
import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import AdminFulfillmentSetPage from './page.tsx';

describe(AdminFulfillmentSetPage, () => {
  describe.each<[string, string | undefined, number]>([
    ['no page', undefined, 1],
    ['page 2', '2', 2],
  ])(
    'having %s',
    (_: string, pageFixture: string | undefined, expectedPage: number) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          (
            runWithSessionToken as Mock<typeof runWithSessionToken>
          ).mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
          (
            findFulfillmentSet as Mock<typeof findFulfillmentSet>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: FulfillmentSetFixtures.any,
          });
          (
            searchServiceZones as Mock<typeof searchServiceZones>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: ServiceZoneFixtures.anyPage,
          });
          (
            listStockLocations as Mock<typeof listStockLocations>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: [StockLocationFixtures.any],
          });
          (
            readFulfillmentAdministrationResult as Mock<
              typeof readFulfillmentAdministrationResult
            >
          ).mockImplementationOnce((pageResult) =>
            pageResult.isSuccess ? pageResult.value : undefined,
          );

          result = await AdminFulfillmentSetPage({
            params: Promise.resolve({
              fulfillmentSetId: FulfillmentSetFixtures.any.id,
              storeId: FulfillmentSetFixtures.any.storeId,
            }),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call findFulfillmentSet() with the store id and the fulfillment set id', () => {
          expect(findFulfillmentSet).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            FulfillmentSetFixtures.any.storeId,
            FulfillmentSetFixtures.any.id,
          );
        });

        it('should call searchServiceZones() with the page', () => {
          expect(searchServiceZones).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            FulfillmentSetFixtures.any.storeId,
            FulfillmentSetFixtures.any.id,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should call listStockLocations() with the store id', () => {
          expect(listStockLocations).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            FulfillmentSetFixtures.any.storeId,
          );
        });

        it('should call readFulfillmentAdministrationResult() with the values', () => {
          expect(
            readFulfillmentAdministrationResult,
          ).toHaveBeenCalledExactlyOnceWith({
            isSuccess: true,
            value: [
              FulfillmentSetFixtures.any,
              ServiceZoneFixtures.anyPage,
              [StockLocationFixtures.any],
            ],
          });
        });

        it('should render ServiceZoneDirectory', () => {
          expect(result).toStrictEqual(
            <ServiceZoneDirectory
              fulfillmentSet={FulfillmentSetFixtures.any}
              serviceZonePage={ServiceZoneFixtures.anyPage}
              stockLocations={[StockLocationFixtures.any]}
            />,
          );
        });
      });
    },
  );
});
