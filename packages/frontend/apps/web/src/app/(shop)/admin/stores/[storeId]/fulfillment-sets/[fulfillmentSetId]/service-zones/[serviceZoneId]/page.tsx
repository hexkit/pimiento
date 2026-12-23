import {
  type FulfillmentSet,
  type GeoZonePage,
  type ServiceZone,
} from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { GeoZoneDirectory } from '../../../../../../../../../fulfillment/components/GeoZoneDirectory.tsx';
import { GEO_ZONE_PAGE_SIZE } from '../../../../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { type ServiceZonePath } from '../../../../../../../../../fulfillment/models/ServiceZonePath.ts';
import { findFulfillmentSet } from '../../../../../../../../../fulfillment/server/findFulfillmentSet.ts';
import { findServiceZone } from '../../../../../../../../../fulfillment/server/findServiceZone.ts';
import { searchGeoZones } from '../../../../../../../../../fulfillment/server/geoZoneHttpApi.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { combineHttpApiResults } from '../../../../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../../../stores/calculations/readPageNumber.ts';

export const metadata: Metadata = {
  title: 'Service zone',
};

type ServiceZonePageValues = [FulfillmentSet, ServiceZone, GeoZonePage];

export default async function AdminServiceZonePage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]'>): Promise<React.JSX.Element> {
  const [serviceZonePath, { page: pageParameter }]: [
    ServiceZonePath,
    Awaited<typeof searchParams>,
  ] = await Promise.all([params, searchParams]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<ServiceZonePageValues> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<ServiceZonePageValues>> =>
        combineHttpApiResults<ServiceZonePageValues>(
          await Promise.all([
            findFulfillmentSet(
              accessToken,
              serviceZonePath.storeId,
              serviceZonePath.fulfillmentSetId,
            ),
            findServiceZone(accessToken, serviceZonePath),
            searchGeoZones(accessToken, serviceZonePath, {
              page,
              pageSize: GEO_ZONE_PAGE_SIZE,
            }),
          ]),
        ),
    );
  const [fulfillmentSet, serviceZone, geoZonePage]: ServiceZonePageValues =
    readFulfillmentAdministrationResult(result);

  return (
    <GeoZoneDirectory
      fulfillmentSet={fulfillmentSet}
      geoZonePage={geoZonePage}
      serviceZone={serviceZone}
    />
  );
}
