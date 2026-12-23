import 'server-only';

import {
  type GeoZoneAddition,
  type GeoZoneList,
  type GeoZonePage,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildGeoZonesApiPath } from '../calculations/buildFulfillmentApiPath.ts';
import { buildFulfillmentSearchQuery } from '../calculations/buildFulfillmentSearchQuery.ts';
import { type GeoZoneSearchCriteria } from '../models/GeoZoneSearchCriteria.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';

export async function addGeoZones(
  accessToken: string,
  path: ServiceZonePath,
  geoZoneAddition: GeoZoneAddition,
): Promise<HttpApiResult<GeoZoneList>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<GeoZoneList>(
    httpApiUrl,
    buildGeoZonesApiPath(
      path.storeId,
      path.fulfillmentSetId,
      path.serviceZoneId,
    ),
    geoZoneAddition,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteGeoZone(
  accessToken: string,
  path: ServiceZonePath,
  geoZoneId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildGeoZonesApiPath(path.storeId, path.fulfillmentSetId, path.serviceZoneId)}/${encodeURIComponent(geoZoneId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchGeoZones(
  accessToken: string,
  path: ServiceZonePath,
  criteria: GeoZoneSearchCriteria,
): Promise<HttpApiResult<GeoZonePage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<GeoZonePage>(
    httpApiUrl,
    `${buildGeoZonesApiPath(path.storeId, path.fulfillmentSetId, path.serviceZoneId)}?${buildFulfillmentSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}
