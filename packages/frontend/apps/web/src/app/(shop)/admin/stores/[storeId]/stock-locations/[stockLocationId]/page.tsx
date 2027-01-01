import { type StockLocation } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { StockLocationOverview } from '../../../../../../../fulfillment/components/StockLocationOverview.tsx';
import { findStockLocation } from '../../../../../../../fulfillment/server/findStockLocation.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';

export const metadata: Metadata = {
  title: 'Stock location',
};

export default async function AdminStockLocationPage({
  params,
}: PageProps<'/admin/stores/[storeId]/stock-locations/[stockLocationId]'>): Promise<React.JSX.Element> {
  const { stockLocationId, storeId } = await params;
  const result: HttpApiResult<StockLocation> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StockLocation>> =>
      findStockLocation(accessToken, storeId, stockLocationId),
  );

  return (
    <StockLocationOverview
      stockLocation={readFulfillmentAdministrationResult(result)}
    />
  );
}
