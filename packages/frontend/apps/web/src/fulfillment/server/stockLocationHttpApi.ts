import 'server-only';

import {
  type StockLocation,
  type StockLocationCreation,
  type StockLocationPage,
  type StockLocationUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildStockLocationsApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type StockLocationSearchCriteria } from '../models/StockLocationSearchCriteria.ts';

export async function createStockLocation(
  accessToken: string,
  storeId: string,
  stockLocationCreation: StockLocationCreation,
): Promise<HttpApiResult<StockLocation>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<StockLocation>(
    httpApiUrl,
    buildStockLocationsApiPath(storeId),
    stockLocationCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteStockLocation(
  accessToken: string,
  storeId: string,
  stockLocationId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildStockLocationsApiPath(storeId)}/${encodeURIComponent(stockLocationId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchStockLocations(
  accessToken: string,
  storeId: string,
  criteria: StockLocationSearchCriteria,
): Promise<HttpApiResult<StockLocationPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<StockLocationPage>(
    httpApiUrl,
    `${buildStockLocationsApiPath(storeId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateStockLocation(
  accessToken: string,
  storeId: string,
  stockLocationId: string,
  stockLocationUpdate: StockLocationUpdate,
): Promise<HttpApiResult<StockLocation>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<StockLocation>(
    httpApiUrl,
    `${buildStockLocationsApiPath(storeId)}/${encodeURIComponent(stockLocationId)}`,
    stockLocationUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
