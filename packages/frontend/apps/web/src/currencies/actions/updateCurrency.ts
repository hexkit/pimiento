'use server';

import { type Currency } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readCurrencyUpdate } from '../calculations/readCurrencyUpdate.ts';
import { type CurrencyFormState } from '../models/CurrencyFormState.ts';
import { updateCurrency as updateCurrencyInHttpApi } from '../server/currencyHttpApi.ts';

export async function updateCurrency(
  previousState: CurrencyFormState,
  formData: FormData,
): Promise<CurrencyFormState> {
  const result: HttpApiResult<Currency> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Currency>> =>
      updateCurrencyInHttpApi(
        accessToken,
        readFormText(formData, 'code'),
        readCurrencyUpdate(formData),
      ),
  );

  if (!result.isSuccess) {
    return {
      failureCode: result.code,
      savedCount: previousState.savedCount,
      savedName: undefined,
    };
  }

  revalidatePath('/admin/currencies', 'page');

  return {
    failureCode: undefined,
    savedCount: previousState.savedCount + 1,
    savedName: result.value.name,
  };
}
