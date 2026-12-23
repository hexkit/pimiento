'use server';

import { type GeoZoneCreation, type GeoZoneList } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { buildGeoZoneCreations } from '../calculations/buildGeoZoneCreations.ts';
import { readGeoZoneDraft } from '../calculations/readGeoZoneDraft.ts';
import { readServiceZonePath } from '../calculations/readServiceZonePath.ts';
import { MAXIMUM_GEO_ZONES_PER_ADDITION } from '../models/fulfillmentAdministrationLimits.ts';
import { type GeoZoneAdditionState } from '../models/GeoZoneAdditionState.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { addGeoZones as addGeoZonesInHttpApi } from '../server/geoZoneHttpApi.ts';

export async function addGeoZones(
  _previousState: GeoZoneAdditionState,
  formData: FormData,
): Promise<GeoZoneAdditionState> {
  const path: ServiceZonePath = readServiceZonePath(formData);
  const geoZones: GeoZoneCreation[] = buildGeoZoneCreations(
    readGeoZoneDraft(formData),
  );

  const [firstGeoZone, ...otherGeoZones]: GeoZoneCreation[] = geoZones;

  if (
    firstGeoZone === undefined ||
    geoZones.length > MAXIMUM_GEO_ZONES_PER_ADDITION
  ) {
    return { addedCount: undefined, failureCode: 'invalid-request' };
  }

  const result: HttpApiResult<GeoZoneList> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<GeoZoneList>> =>
      addGeoZonesInHttpApi(accessToken, path, {
        geoZones: [firstGeoZone, ...otherGeoZones],
      }),
  );

  if (!result.isSuccess) {
    return { addedCount: undefined, failureCode: result.code };
  }

  revalidatePath(
    '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]',
    'page',
  );

  return { addedCount: result.value.geoZones.length, failureCode: undefined };
}
