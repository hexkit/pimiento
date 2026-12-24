import 'server-only';

import {
  type ShippingOption,
  type ShippingOptionCreation,
  type ShippingOptionPage,
  type ShippingOptionUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildShippingOptionsApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type ShippingOptionSearchCriteria } from '../models/ShippingOptionSearchCriteria.ts';

export async function createShippingOption(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
  shippingOptionCreation: ShippingOptionCreation,
): Promise<HttpApiResult<ShippingOption>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ShippingOption>(
    httpApiUrl,
    buildShippingOptionsApiPath(storeId, shippingProfileId),
    shippingOptionCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteShippingOption(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
  shippingOptionId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildShippingOptionsApiPath(storeId, shippingProfileId)}/${encodeURIComponent(shippingOptionId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchShippingOptions(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
  criteria: ShippingOptionSearchCriteria,
): Promise<HttpApiResult<ShippingOptionPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ShippingOptionPage>(
    httpApiUrl,
    `${buildShippingOptionsApiPath(storeId, shippingProfileId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateShippingOption(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
  shippingOptionId: string,
  shippingOptionUpdate: ShippingOptionUpdate,
): Promise<HttpApiResult<ShippingOption>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ShippingOption>(
    httpApiUrl,
    `${buildShippingOptionsApiPath(storeId, shippingProfileId)}/${encodeURIComponent(shippingOptionId)}`,
    shippingOptionUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
