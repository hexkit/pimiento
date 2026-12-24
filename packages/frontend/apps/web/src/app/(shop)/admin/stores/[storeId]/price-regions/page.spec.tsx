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
  import('../../../../../../currencies/server/currencyHttpApi.ts'),
  () => ({
    listCurrencies: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../priceRegions/server/priceRegionHttpApi.ts'),
  () => ({
    searchPriceRegions: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);
vitest.mock(
  import('../../../../../../priceRegions/components/PriceRegionDirectory.tsx'),
  () => ({
    PriceRegionDirectory: vitest.fn<() => React.JSX.Element>(),
  }),
);

import { CurrencyFixtures } from '../../../../../../currencies/fixtures/CurrencyFixtures.ts';
import { listCurrencies } from '../../../../../../currencies/server/currencyHttpApi.ts';
import { PriceRegionDirectory } from '../../../../../../priceRegions/components/PriceRegionDirectory.tsx';
import { PriceRegionFixtures } from '../../../../../../priceRegions/fixtures/PriceRegionFixtures.ts';
import { searchPriceRegions } from '../../../../../../priceRegions/server/priceRegionHttpApi.ts';
import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';
import AdminStorePriceRegionsPage from './page.tsx';

describe(AdminStorePriceRegionsPage, () => {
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
            searchPriceRegions as Mock<typeof searchPriceRegions>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: PriceRegionFixtures.anyPage,
          });
          (listCurrencies as Mock<typeof listCurrencies>).mockResolvedValueOnce(
            {
              isSuccess: true,
              value: CurrencyFixtures.anyList,
            },
          );
          (
            readStoreAdministrationResult as Mock<
              typeof readStoreAdministrationResult
            >
          ).mockReturnValueOnce([
            PriceRegionFixtures.anyPage,
            CurrencyFixtures.anyList,
          ]);

          result = await AdminStorePriceRegionsPage({
            params: Promise.resolve({ storeId: StoreFixtures.any.id }),
            searchParams: Promise.resolve(
              pageFixture === undefined ? {} : { page: pageFixture },
            ),
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchPriceRegions() with the store id and the page', () => {
          expect(searchPriceRegions).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            StoreFixtures.any.id,
            { page: expectedPage, pageSize: 20 },
          );
        });

        it('should call listCurrencies()', () => {
          expect(listCurrencies).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
          );
        });

        it('should call readStoreAdministrationResult() with the page and the currencies', () => {
          expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith(
            {
              isSuccess: true,
              value: [PriceRegionFixtures.anyPage, CurrencyFixtures.anyList],
            },
          );
        });

        it('should render PriceRegionDirectory with the currencies, the page and the store id', () => {
          expect(result).toStrictEqual(
            <PriceRegionDirectory
              currencies={CurrencyFixtures.anyList.currencies}
              priceRegionPage={PriceRegionFixtures.anyPage}
              storeId={StoreFixtures.any.id}
            />,
          );
        });
      });
    },
  );
});
