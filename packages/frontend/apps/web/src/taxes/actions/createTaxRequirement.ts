'use server';

import {
  type TaxRequirement,
  type TaxRequirementCreation,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxRequirementCreation } from '../calculations/readTaxRequirementCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { createTaxItem } from '../server/taxItemHttpApi.ts';

export async function createTaxRequirement(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxRequirementCreation(formData),
    async (
      accessToken: string,
      creation: TaxRequirementCreation,
    ): Promise<HttpApiResult<TaxRequirement>> =>
      createTaxItem(
        accessToken,
        readFormText(formData, 'storeId'),
        'taxRequirement',
        creation,
      ),
  );
}
