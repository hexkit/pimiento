'use server';

import { type StockLocation } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type ItemFormState } from '../../common/models/ItemFormState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readStockLocationCreation } from '../calculations/readStockLocationCreation.ts';
import { updateStockLocation as updateStockLocationInHttpApi } from '../server/stockLocationHttpApi.ts';

export async function updateStockLocation(
  previousState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const result: HttpApiResult<StockLocation> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StockLocation>> =>
      updateStockLocationInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'stockLocationId'),
        readStockLocationCreation(formData),
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath('/admin/stores/[storeId]/stock-locations', 'page');
  revalidatePath(
    '/admin/stores/[storeId]/stock-locations/[stockLocationId]',
    'page',
  );

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
