import 'server-only';

import {
  type FulfillmentSet,
  type FulfillmentSetCreation,
  type FulfillmentSetPage,
  type FulfillmentSetUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildFulfillmentSetsApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type FulfillmentSetSearchCriteria } from '../models/FulfillmentSetSearchCriteria.ts';

export async function createFulfillmentSet(
  accessToken: string,
  storeId: string,
  fulfillmentSetCreation: FulfillmentSetCreation,
): Promise<HttpApiResult<FulfillmentSet>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<FulfillmentSet>(
    httpApiUrl,
    buildFulfillmentSetsApiPath(storeId),
    fulfillmentSetCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteFulfillmentSet(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildFulfillmentSetsApiPath(storeId)}/${encodeURIComponent(fulfillmentSetId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchFulfillmentSets(
  accessToken: string,
  storeId: string,
  criteria: FulfillmentSetSearchCriteria,
): Promise<HttpApiResult<FulfillmentSetPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<FulfillmentSetPage>(
    httpApiUrl,
    `${buildFulfillmentSetsApiPath(storeId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateFulfillmentSet(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
  fulfillmentSetUpdate: FulfillmentSetUpdate,
): Promise<HttpApiResult<FulfillmentSet>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<FulfillmentSet>(
    httpApiUrl,
    `${buildFulfillmentSetsApiPath(storeId)}/${encodeURIComponent(fulfillmentSetId)}`,
    fulfillmentSetUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
