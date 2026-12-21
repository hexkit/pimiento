import 'server-only';

import {
  type Store,
  type StoreCreation,
  type StoreManagerList,
  type StorePage,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { putToHttpApi } from '../../http/api/putToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { type StoreSearchCriteria } from '../models/StoreSearchCriteria.ts';

export async function addStoreManager(
  accessToken: string,
  storeId: string,
  userId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return putToHttpApi(
    httpApiUrl,
    `${buildStorePath(storeId)}/managers/${encodeURIComponent(userId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function createStore(
  accessToken: string,
  storeCreation: StoreCreation,
): Promise<HttpApiResult<Store>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<Store>(
    httpApiUrl,
    '/v1/stores',
    storeCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteStore(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    buildStorePath(storeId),
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function findStore(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<Store>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<Store>(
    httpApiUrl,
    buildStorePath(storeId),
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function listStoreManagers(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<StoreManagerList>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<StoreManagerList>(
    httpApiUrl,
    `${buildStorePath(storeId)}/managers`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function removeStoreManager(
  accessToken: string,
  storeId: string,
  userId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildStorePath(storeId)}/managers/${encodeURIComponent(userId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchStores(
  accessToken: string,
  criteria: StoreSearchCriteria,
): Promise<HttpApiResult<StorePage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const query: URLSearchParams = new URLSearchParams({
    ...(criteria.nameLike === undefined ? {} : { nameLike: criteria.nameLike }),
    page: String(criteria.page),
    pageSize: String(criteria.pageSize),
  });

  return getFromHttpApi<StorePage>(
    httpApiUrl,
    `/v1/stores?${query.toString()}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

function buildStorePath(storeId: string): string {
  return `/v1/stores/${encodeURIComponent(storeId)}`;
}
