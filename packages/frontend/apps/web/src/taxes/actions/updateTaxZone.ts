'use server';

import { type TaxZone, type TaxZoneUpdate } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxZoneCreation } from '../calculations/readTaxZoneCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { updateTaxItem } from '../server/taxItemHttpApi.ts';

export async function updateTaxZone(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxZoneCreation(formData),
    async (
      accessToken: string,
      update: TaxZoneUpdate,
    ): Promise<HttpApiResult<TaxZone>> =>
      updateTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'taxZone',
        readFormText(formData, 'id'),
        update,
      ),
  );
}
