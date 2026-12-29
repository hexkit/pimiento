import 'server-only';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildTaxItemsApiPath } from '../calculations/buildTaxItemsApiPath.ts';
import { buildTaxSearchQuery } from '../calculations/buildTaxSearchQuery.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { type TaxItemTypes } from '../models/TaxItemTypes.ts';
import { type TaxSearchCriteria } from '../models/TaxSearchCriteria.ts';

export async function createTaxItem<TKind extends TaxItemKind>(
  accessToken: string,
  storeId: string,
  kind: TKind,
  creation: TaxItemTypes[TKind]['creation'],
): Promise<HttpApiResult<TaxItemTypes[TKind]['item']>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<TaxItemTypes[TKind]['item']>(
    httpApiUrl,
    buildTaxItemsApiPath(storeId, kind),
    creation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteTaxItem(
  accessToken: string,
  storeId: string,
  kind: TaxItemKind,
  id: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildTaxItemsApiPath(storeId, kind)}/${encodeURIComponent(id)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchTaxItems<TKind extends TaxItemKind>(
  accessToken: string,
  storeId: string,
  kind: TKind,
  criteria: TaxSearchCriteria,
): Promise<HttpApiResult<TaxItemPage<TaxItemTypes[TKind]['item']>>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<TaxItemPage<TaxItemTypes[TKind]['item']>>(
    httpApiUrl,
    `${buildTaxItemsApiPath(storeId, kind)}?${buildTaxSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateTaxItem<TKind extends TaxItemKind>(
  accessToken: string,
  storeId: string,
  kind: TKind,
  id: string,
  update: TaxItemTypes[TKind]['update'],
): Promise<HttpApiResult<TaxItemTypes[TKind]['item']>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<TaxItemTypes[TKind]['item']>(
    httpApiUrl,
    `${buildTaxItemsApiPath(storeId, kind)}/${encodeURIComponent(id)}`,
    update,
    buildHttpApiBearerHeaders(accessToken),
  );
}
