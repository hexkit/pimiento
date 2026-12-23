'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteShippingProfile as deleteShippingProfileInHttpApi } from '../server/shippingProfileHttpApi.ts';

export async function deleteShippingProfile(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const shippingProfileId: string = readFormText(formData, 'shippingProfileId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteShippingProfileInHttpApi(accessToken, storeId, shippingProfileId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/shipping-profiles', 'page');

  return { failureCode: undefined };
}
