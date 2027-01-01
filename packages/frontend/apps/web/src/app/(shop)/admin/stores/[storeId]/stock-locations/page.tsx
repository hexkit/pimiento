import { type StockLocationPage } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { StockLocationDirectory } from '../../../../../../fulfillment/components/StockLocationDirectory.tsx';
import { STOCK_LOCATION_PAGE_SIZE } from '../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { searchStockLocations } from '../../../../../../fulfillment/server/stockLocationHttpApi.ts';
import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Stock locations',
};

export default async function AdminStoreStockLocationsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/stock-locations'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<StockLocationPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StockLocationPage>> =>
      searchStockLocations(accessToken, storeId, {
        page,
        pageSize: STOCK_LOCATION_PAGE_SIZE,
      }),
  );

  return (
    <StockLocationDirectory
      stockLocationPage={readStoreAdministrationResult(result)}
      storeId={storeId}
    />
  );
}
