import {
  type CurrencyList,
  type PriceRegionPage,
} from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { listCurrencies } from '../../../../../../currencies/server/currencyHttpApi.ts';
import { combineHttpApiResults } from '../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { PriceRegionDirectory } from '../../../../../../priceRegions/components/PriceRegionDirectory.tsx';
import { PRICE_REGION_PAGE_SIZE } from '../../../../../../priceRegions/models/priceRegionAdministrationLimits.ts';
import { searchPriceRegions } from '../../../../../../priceRegions/server/priceRegionHttpApi.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Price regions',
};

type PriceRegionsPageValues = [PriceRegionPage, CurrencyList];

export default async function AdminStorePriceRegionsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/price-regions'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<PriceRegionsPageValues> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<PriceRegionsPageValues>> =>
        combineHttpApiResults<PriceRegionsPageValues>(
          await Promise.all([
            searchPriceRegions(accessToken, storeId, {
              page,
              pageSize: PRICE_REGION_PAGE_SIZE,
            }),
            listCurrencies(accessToken),
          ]),
        ),
    );
  const [priceRegionPage, { currencies }]: PriceRegionsPageValues =
    readStoreAdministrationResult(result);

  return (
    <PriceRegionDirectory
      currencies={currencies}
      priceRegionPage={priceRegionPage}
      storeId={storeId}
    />
  );
}
