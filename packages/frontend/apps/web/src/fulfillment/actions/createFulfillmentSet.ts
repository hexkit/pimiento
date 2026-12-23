'use server';

import { type FulfillmentSet } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentSetCreationState } from '../models/FulfillmentSetCreationState.ts';
import { createFulfillmentSet as createFulfillmentSetInHttpApi } from '../server/fulfillmentSetHttpApi.ts';

export async function createFulfillmentSet(
  _previousState: FulfillmentSetCreationState,
  formData: FormData,
): Promise<FulfillmentSetCreationState> {
  const storeId: string = readFormText(formData, 'storeId');
  const name: string = readFormText(formData, 'name');
  const result: HttpApiResult<FulfillmentSet> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<FulfillmentSet>> =>
      createFulfillmentSetInHttpApi(accessToken, storeId, { name }),
  );

  if (!result.isSuccess) {
    return { createdName: undefined, failureCode: result.code, name };
  }

  revalidatePath('/admin/stores/[storeId]/fulfillment-sets', 'page');

  return { createdName: result.value.name, failureCode: undefined, name: '' };
}
