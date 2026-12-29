'use server';

import { type Tax, type TaxUpdate } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxRelationsUpdate } from '../calculations/readTaxRelationsUpdate.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { updateTaxItem } from '../server/taxItemHttpApi.ts';

export async function updateTaxRelations(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxRelationsUpdate(formData),
    async (
      accessToken: string,
      update: TaxUpdate,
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
