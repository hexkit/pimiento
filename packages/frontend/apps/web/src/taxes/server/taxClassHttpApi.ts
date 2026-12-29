import 'server-only';

import {
  type TaxClass,
  type TaxClassCreation,
  type TaxClassPage,
  type TaxClassUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildTaxClassesApiPath } from '../calculations/buildTaxClassesApiPath.ts';
import { buildTaxSearchQuery } from '../calculations/buildTaxSearchQuery.ts';
import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';

export async function createTaxClass(
  accessToken: string,
  storeId: string,
  taxClassCreation: TaxClassCreation,
): Promise<HttpApiResult<TaxClass>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<TaxClass>(
    httpApiUrl,
    buildTaxClassesApiPath(storeId),
    taxClassCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteTaxClass(
  accessToken: string,
  storeId: string,
  taxClassId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildTaxClassesApiPath(storeId)}/${encodeURIComponent(taxClassId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchTaxClasses(
  accessToken: string,
  storeId: string,
  criteria: TaxSearchCriteria,
): Promise<HttpApiResult<TaxClassPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<TaxClassPage>(
    httpApiUrl,
    `${buildTaxClassesApiPath(storeId)}?${buildTaxSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateTaxClass(
  accessToken: string,
  storeId: string,
  taxClassId: string,
  taxClassUpdate: TaxClassUpdate,
): Promise<HttpApiResult<TaxClass>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<TaxClass>(
    httpApiUrl,
    `${buildTaxClassesApiPath(storeId)}/${encodeURIComponent(taxClassId)}`,
    taxClassUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
