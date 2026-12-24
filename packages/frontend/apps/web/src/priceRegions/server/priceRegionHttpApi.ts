import 'server-only';

import {
  type PriceRegion,
  type PriceRegionCreation,
  type PriceRegionPage,
  type PriceRegionUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildPriceRegionsApiPath } from '../calculations/buildPriceRegionsApiPath.ts';
import { type PriceRegionSearchCriteria } from '../models/PriceRegionSearchCriteria.ts';

export async function createPriceRegion(
  accessToken: string,
  storeId: string,
  priceRegionCreation: PriceRegionCreation,
): Promise<HttpApiResult<PriceRegion>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<PriceRegion>(
    httpApiUrl,
    buildPriceRegionsApiPath(storeId),
    priceRegionCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deletePriceRegion(
  accessToken: string,
  storeId: string,
  priceRegionId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildPriceRegionsApiPath(storeId)}/${encodeURIComponent(priceRegionId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchPriceRegions(
  accessToken: string,
  storeId: string,
  criteria: PriceRegionSearchCriteria,
): Promise<HttpApiResult<PriceRegionPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const query: URLSearchParams = new URLSearchParams({
    page: String(criteria.page),
    pageSize: String(criteria.pageSize),
  });

  return getFromHttpApi<PriceRegionPage>(
    httpApiUrl,
    `${buildPriceRegionsApiPath(storeId)}?${query.toString()}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updatePriceRegion(
  accessToken: string,
  storeId: string,
  priceRegionId: string,
  priceRegionUpdate: PriceRegionUpdate,
): Promise<HttpApiResult<PriceRegion>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<PriceRegion>(
    httpApiUrl,
    `${buildPriceRegionsApiPath(storeId)}/${encodeURIComponent(priceRegionId)}`,
    priceRegionUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
