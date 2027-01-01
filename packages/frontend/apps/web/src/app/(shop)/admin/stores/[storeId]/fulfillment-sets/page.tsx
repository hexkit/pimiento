import {
  type FulfillmentSetPage,
  type StockLocation,
} from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { FulfillmentSetDirectory } from '../../../../../../fulfillment/components/FulfillmentSetDirectory.tsx';
import { FULFILLMENT_SET_PAGE_SIZE } from '../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { searchFulfillmentSets } from '../../../../../../fulfillment/server/fulfillmentSetHttpApi.ts';
import { listStockLocations } from '../../../../../../fulfillment/server/listStockLocations.ts';
import { combineHttpApiResults } from '../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Fulfillment sets',
};

type FulfillmentSetsPageValues = [FulfillmentSetPage, StockLocation[]];

export default async function AdminStoreFulfillmentSetsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/fulfillment-sets'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<FulfillmentSetsPageValues> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<FulfillmentSetsPageValues>> =>
        combineHttpApiResults<FulfillmentSetsPageValues>(
          await Promise.all([
            searchFulfillmentSets(accessToken, storeId, {
              page,
              pageSize: FULFILLMENT_SET_PAGE_SIZE,
            }),
            listStockLocations(accessToken, storeId),
          ]),
        ),
    );
  const [fulfillmentSetPage, stockLocations]: FulfillmentSetsPageValues =
    readStoreAdministrationResult(result);

  return (
    <FulfillmentSetDirectory
      fulfillmentSetPage={fulfillmentSetPage}
      stockLocations={stockLocations}
      storeId={storeId}
    />
  );
}
