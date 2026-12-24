'use server';

import {
  type PriceRegion,
  type PriceRegionCreation,
} from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readPriceRegionCreation } from '../calculations/readPriceRegionCreation.ts';
import { type PriceRegionFormState } from '../models/PriceRegionFormState.ts';
import { updatePriceRegion as updatePriceRegionInHttpApi } from '../server/priceRegionHttpApi.ts';

export async function updatePriceRegion(
  previousState: PriceRegionFormState,
  formData: FormData,
): Promise<PriceRegionFormState> {
  const priceRegionCreation: PriceRegionCreation | undefined =
    readPriceRegionCreation(formData);

  if (priceRegionCreation === undefined) {
    return {
      failureCode: 'invalid-request',
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  const result: HttpApiResult<PriceRegion> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<PriceRegion>> =>
      updatePriceRegionInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'priceRegionId'),
        priceRegionCreation,
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath('/admin/stores/[storeId]/price-regions', 'page');

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
