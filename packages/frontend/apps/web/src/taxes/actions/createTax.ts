'use server';

import { type Tax, type TaxCreation } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxCreation } from '../calculations/readTaxCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { createTaxItem } from '../server/taxItemHttpApi.ts';

export async function createTax(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxCreation(formData),
    async (
      accessToken: string,
      creation: TaxCreation,
    ): Promise<HttpApiResult<Tax>> =>
      createTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'tax',
        creation,
      ),
  );
}
