'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readServiceZonePath } from '../calculations/readServiceZonePath.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { deleteGeoZone as deleteGeoZoneInHttpApi } from '../server/geoZoneHttpApi.ts';

export async function deleteGeoZone(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const path: ServiceZonePath = readServiceZonePath(formData);
  const geoZoneId: string = readFormText(formData, 'geoZoneId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteGeoZoneInHttpApi(accessToken, path, geoZoneId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath(
    '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]',
    'page',
  );

  return { failureCode: undefined };
}
