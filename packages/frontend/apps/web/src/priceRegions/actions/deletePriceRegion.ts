'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deletePriceRegion as deletePriceRegionInHttpApi } from '../server/priceRegionHttpApi.ts';

export async function deletePriceRegion(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const storeId: string = readFormText(formData, 'storeId');
  const priceRegionId: string = readFormText(formData, 'priceRegionId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deletePriceRegionInHttpApi(accessToken, storeId, priceRegionId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/price-regions', 'page');

  return { failureCode: undefined };
}
