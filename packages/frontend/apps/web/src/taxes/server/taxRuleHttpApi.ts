import 'server-only';

import {
  type TaxRule,
  type TaxRuleCreation,
  type TaxRulePage,
  type TaxRuleUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildTaxRulesApiPath } from '../calculations/buildTaxRulesApiPath.ts';
import { buildTaxSearchQuery } from '../calculations/buildTaxSearchQuery.ts';
import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';

export async function createTaxRule(
  accessToken: string,
  storeId: string,
  taxId: string,
  taxRuleCreation: TaxRuleCreation,
): Promise<HttpApiResult<TaxRule>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<TaxRule>(
    httpApiUrl,
    buildTaxRulesApiPath(storeId, taxId),
    taxRuleCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteTaxRule(
  accessToken: string,
  storeId: string,
  taxId: string,
  taxRuleId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildTaxRulesApiPath(storeId, taxId)}/${encodeURIComponent(taxRuleId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchTaxRules(
  accessToken: string,
  storeId: string,
  taxId: string,
  criteria: Omit<TaxSearchCriteria, 'nameLike'>,
): Promise<HttpApiResult<TaxRulePage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<TaxRulePage>(
    httpApiUrl,
    `${buildTaxRulesApiPath(storeId, taxId)}?${buildTaxSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateTaxRule(
  accessToken: string,
  storeId: string,
  taxId: string,
  taxRuleId: string,
  taxRuleUpdate: TaxRuleUpdate,
): Promise<HttpApiResult<TaxRule>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<TaxRule>(
    httpApiUrl,
    `${buildTaxRulesApiPath(storeId, taxId)}/${encodeURIComponent(taxRuleId)}`,
    taxRuleUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
