import {
  type FulfillmentSet,
  type ServiceZonePage,
  type StockLocation,
} from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { ServiceZoneDirectory } from '../../../../../../../fulfillment/components/ServiceZoneDirectory.tsx';
import { SERVICE_ZONE_PAGE_SIZE } from '../../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { findFulfillmentSet } from '../../../../../../../fulfillment/server/findFulfillmentSet.ts';
import { listStockLocations } from '../../../../../../../fulfillment/server/listStockLocations.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { searchServiceZones } from '../../../../../../../fulfillment/server/serviceZoneHttpApi.ts';
import { combineHttpApiResults } from '../../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';

export const metadata: Metadata = {
  title: 'Fulfillment set',
};

type FulfillmentSetPageValues = [
  FulfillmentSet,
  ServiceZonePage,
  StockLocation[],
];

export default async function AdminFulfillmentSetPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]'>): Promise<React.JSX.Element> {
  const [{ fulfillmentSetId, storeId }, { page: pageParameter }] =
    await Promise.all([params, searchParams]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<FulfillmentSetPageValues> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<FulfillmentSetPageValues>> =>
        combineHttpApiResults<FulfillmentSetPageValues>(
          await Promise.all([
            findFulfillmentSet(accessToken, storeId, fulfillmentSetId),
            searchServiceZones(accessToken, storeId, fulfillmentSetId, {
              page,
              pageSize: SERVICE_ZONE_PAGE_SIZE,
            }),
            listStockLocations(accessToken, storeId),
          ]),
        ),
    );
  const [
    fulfillmentSet,
    serviceZonePage,
    stockLocations,
  ]: FulfillmentSetPageValues = readFulfillmentAdministrationResult(result);

  return (
    <ServiceZoneDirectory
      fulfillmentSet={fulfillmentSet}
      serviceZonePage={serviceZonePage}
      stockLocations={stockLocations}
    />
  );
}
