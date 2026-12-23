'use server';

import { type ServiceZone } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ServiceZoneCreationState } from '../models/ServiceZoneCreationState.ts';
import { createServiceZone as createServiceZoneInHttpApi } from '../server/serviceZoneHttpApi.ts';

export async function createServiceZone(
  _previousState: ServiceZoneCreationState,
  formData: FormData,
): Promise<ServiceZoneCreationState> {
  const storeId: string = readFormText(formData, 'storeId');
  const fulfillmentSetId: string = readFormText(formData, 'fulfillmentSetId');
  const name: string = readFormText(formData, 'name');
  const result: HttpApiResult<ServiceZone> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ServiceZone>> =>
      createServiceZoneInHttpApi(accessToken, storeId, fulfillmentSetId, {
        name,
      }),
  );

  if (!result.isSuccess) {
    return { createdName: undefined, failureCode: result.code, name };
  }

  revalidatePath(
    '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]',
    'page',
  );

  return { createdName: result.value.name, failureCode: undefined, name: '' };
}
