'use server';

import { type Tax } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxSettings } from '../calculations/readTaxSettings.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { type TaxSettings } from '../models/TaxSettings.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { updateTaxItem } from '../server/taxItemHttpApi.ts';

export async function updateTaxSettings(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxSettings(formData),
    async (
      accessToken: string,
      update: TaxSettings,
    ): Promise<HttpApiResult<Tax>> =>
      updateTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'tax',
        readFormText(formData, 'id'),
        update,
      ),
  );
}
