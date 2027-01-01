'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { deleteStockLocation as deleteStockLocationInHttpApi } from '../server/stockLocationHttpApi.ts';

export async function deleteStockLocation(
  _previousState: FulfillmentChangeState,
  formData: FormData,
): Promise<FulfillmentChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const stockLocationId: string = readFormText(formData, 'stockLocationId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteStockLocationInHttpApi(accessToken, storeId, stockLocationId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/stock-locations', 'page');

  return { failureCode: undefined };
}
