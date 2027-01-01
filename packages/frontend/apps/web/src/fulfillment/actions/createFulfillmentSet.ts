'use server';

import { type FulfillmentSet } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type ItemFormState } from '../../common/models/ItemFormState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { createFulfillmentSet as createFulfillmentSetInHttpApi } from '../server/fulfillmentSetHttpApi.ts';

export async function createFulfillmentSet(
  previousState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const result: HttpApiResult<FulfillmentSet> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<FulfillmentSet>> =>
      createFulfillmentSetInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        {
          name: readFormText(formData, 'name'),
          stockLocationId: readFormText(formData, 'stockLocationId'),
        },
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath('/admin/stores/[storeId]/fulfillment-sets', 'page');

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
