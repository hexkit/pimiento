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
  import('../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({
    runWithSessionToken: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../fulfillment/server/stockLocationHttpApi.ts'),
  () => ({
    searchStockLocations: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../fulfillment/components/StockLocationDirectory.tsx'),
  () => ({
    StockLocationDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { StockLocationDirectory } from '../../../../../../fulfillment/components/StockLocationDirectory.tsx';
import { StockLocationFixtures } from '../../../../../../fulfillment/fixtures/StockLocationFixtures.ts';
import { searchStockLocations } from '../../../../../../fulfillment/server/stockLocationHttpApi.ts';
import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStoreStockLocationsPage from './page.tsx';

describe(AdminStoreStockLocationsPage, () => {
  describe.each<[string, string | undefined, number]>([
    ['no page', undefined, 1],
    ['page 3', '3', 3],
    ['an invalid page', 'last', 1],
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
            searchStockLocations as Mock<typeof searchStockLocations>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: StockLocationFixtures.anyPage,
          });
          (
            readStoreAdministrationResult as Mock<
              typeof readStoreAdministrationResult
            >
          ).mockReturnValueOnce(StockLocationFixtures.anyPage);

          result = await AdminStoreStockLocationsPage({
            params: Promise.resolve({ storeId: StoreFixtures.any.id }),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchStockLocations() with the store id and the page', () => {
          expect(searchStockLocations).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should render StockLocationDirectory with the page and the store id', () => {
          expect(result).toStrictEqual(
            <StockLocationDirectory
              stockLocationPage={StockLocationFixtures.anyPage}
              storeId={StoreFixtures.any.id}
            />,
          );
        });
      });
    },
  );
});
