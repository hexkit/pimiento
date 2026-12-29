'use server';

import { type TaxRule, type TaxRuleUpdate } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxRuleCreation } from '../calculations/readTaxRuleCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { updateTaxRule as updateTaxRuleInHttpApi } from '../server/taxRuleHttpApi.ts';

export async function updateTaxRule(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxRuleCreation(formData),
    async (
      accessToken: string,
      update: TaxRuleUpdate,
    ): Promise<HttpApiResult<TaxRule>> =>
      updateTaxRuleInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'taxId'),
        readFormText(formData, 'taxRuleId'),
        update,
      ),
  );
}
