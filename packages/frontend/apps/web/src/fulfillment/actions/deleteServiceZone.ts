'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteServiceZone as deleteServiceZoneInHttpApi } from '../server/serviceZoneHttpApi.ts';

export async function deleteServiceZone(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const fulfillmentSetId: string = readFormText(formData, 'fulfillmentSetId');
  const serviceZoneId: string = readFormText(formData, 'serviceZoneId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteServiceZoneInHttpApi(
        accessToken,
        storeId,
        fulfillmentSetId,
        serviceZoneId,
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath(
    '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]',
    'page',
  );

  return { failureCode: undefined };
}
