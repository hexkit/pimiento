'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteShippingOption as deleteShippingOptionInHttpApi } from '../server/shippingOptionHttpApi.ts';

export async function deleteShippingOption(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteShippingOptionInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'shippingProfileId'),
        readFormText(formData, 'shippingOptionId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath(
    '/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]',
    'page',
  );

  return { failureCode: undefined };
}
