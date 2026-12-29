'use server';

import { type TaxClass } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxName } from '../calculations/readTaxName.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { updateTaxClass as updateTaxClassInHttpApi } from '../server/taxClassHttpApi.ts';

export async function updateTaxClass(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  const result: HttpApiResult<TaxClass> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxClass>> =>
      updateTaxClassInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'taxClassId'),
        { name: readTaxName(formData) },
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath('/admin/stores/[storeId]/taxes/classes', 'page');

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
