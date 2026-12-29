'use server';

import { type TaxRule, type TaxRuleCreation } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxRuleCreation } from '../calculations/readTaxRuleCreation.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { saveTaxForm } from '../server/saveTaxForm.ts';
import { createTaxRule as createTaxRuleInHttpApi } from '../server/taxRuleHttpApi.ts';

export async function createTaxRule(
  previousState: TaxFormState,
  formData: FormData,
): Promise<TaxFormState> {
  return saveTaxForm(
    previousState,
    readTaxRuleCreation(formData),
    async (
      accessToken: string,
      creation: TaxRuleCreation,
    ): Promise<HttpApiResult<TaxRule>> =>
      createTaxRuleInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'taxId'),
        creation,
      ),
  );
}
