'use server';

import { type StockLocation } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type ItemFormState } from '../../common/models/ItemFormState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readStockLocationCreation } from '../calculations/readStockLocationCreation.ts';
import { createStockLocation as createStockLocationInHttpApi } from '../server/stockLocationHttpApi.ts';

export async function createStockLocation(
  previousState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const result: HttpApiResult<StockLocation> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StockLocation>> =>
      createStockLocationInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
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

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
