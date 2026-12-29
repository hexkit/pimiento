'use server';

import {
  type TaxRequirement,
  type TaxRequirementUpdate,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxRequirementUpdate } from '../calculations/readTaxRequirementUpdate.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { updateTaxItem } from '../server/taxItemHttpApi.ts';

export async function updateTaxRequirement(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxRequirementUpdate(formData),
    async (
      accessToken: string,
      update: TaxRequirementUpdate,
    ): Promise<HttpApiResult<TaxRequirement>> =>
      updateTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'taxRequirement',
        readFormText(formData, 'id'),
        update,
      ),
  );
}
