'use server';

import { type TaxZone, type TaxZoneCreation } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxZoneCreation } from '../calculations/readTaxZoneCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { createTaxItem } from '../server/taxItemHttpApi.ts';

export async function createTaxZone(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxZoneCreation(formData),
    async (
      accessToken: string,
      creation: TaxZoneCreation,
    ): Promise<HttpApiResult<TaxZone>> =>
      createTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'taxZone',
        creation,
      ),
  );
}
