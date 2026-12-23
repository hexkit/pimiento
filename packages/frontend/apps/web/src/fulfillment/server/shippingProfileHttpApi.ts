import 'server-only';

import {
  type ShippingProfile,
  type ShippingProfileCreation,
  type ShippingProfilePage,
  type ShippingProfileUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildShippingProfilesApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type ShippingProfileSearchCriteria } from '../models/ShippingProfileSearchCriteria.ts';

export async function createShippingProfile(
  accessToken: string,
  storeId: string,
  shippingProfileCreation: ShippingProfileCreation,
): Promise<HttpApiResult<ShippingProfile>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ShippingProfile>(
    httpApiUrl,
    buildShippingProfilesApiPath(storeId),
    shippingProfileCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteShippingProfile(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildShippingProfilesApiPath(storeId)}/${encodeURIComponent(shippingProfileId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchShippingProfiles(
  accessToken: string,
  storeId: string,
  criteria: ShippingProfileSearchCriteria,
): Promise<HttpApiResult<ShippingProfilePage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ShippingProfilePage>(
    httpApiUrl,
    `${buildShippingProfilesApiPath(storeId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateShippingProfile(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
  shippingProfileUpdate: ShippingProfileUpdate,
): Promise<HttpApiResult<ShippingProfile>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ShippingProfile>(
    httpApiUrl,
    `${buildShippingProfilesApiPath(storeId)}/${encodeURIComponent(shippingProfileId)}`,
    shippingProfileUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
