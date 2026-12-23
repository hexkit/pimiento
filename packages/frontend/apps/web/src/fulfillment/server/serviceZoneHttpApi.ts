import 'server-only';

import {
  type ServiceZone,
  type ServiceZoneCreation,
  type ServiceZonePage,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildServiceZonesApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type ServiceZoneSearchCriteria } from '../models/ServiceZoneSearchCriteria.ts';

export async function createServiceZone(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
  serviceZoneCreation: ServiceZoneCreation,
): Promise<HttpApiResult<ServiceZone>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ServiceZone>(
    httpApiUrl,
    buildServiceZonesApiPath(storeId, fulfillmentSetId),
    serviceZoneCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteServiceZone(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
  serviceZoneId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildServiceZonesApiPath(storeId, fulfillmentSetId)}/${encodeURIComponent(serviceZoneId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchServiceZones(
  accessToken: string,
  storeId: string,
  fulfillmentSetId: string,
  criteria: ServiceZoneSearchCriteria,
): Promise<HttpApiResult<ServiceZonePage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ServiceZonePage>(
    httpApiUrl,
    `${buildServiceZonesApiPath(storeId, fulfillmentSetId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}
