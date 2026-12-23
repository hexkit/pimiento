'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteFulfillmentSet as deleteFulfillmentSetInHttpApi } from '../server/fulfillmentSetHttpApi.ts';

export async function deleteFulfillmentSet(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const fulfillmentSetId: string = readFormText(formData, 'fulfillmentSetId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteFulfillmentSetInHttpApi(accessToken, storeId, fulfillmentSetId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/fulfillment-sets', 'page');

  return { failureCode: undefined };
}
