import 'server-only';

import { type ServiceZone, type ServiceZonePage } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { searchServiceZones } from './serviceZoneHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findServiceZone(
  accessToken: string,
  path: ServiceZonePath,
): Promise<HttpApiResult<ServiceZone>> {
  const result: HttpApiResult<ServiceZonePage> = await searchServiceZones(
    accessToken,
    path.storeId,
    path.fulfillmentSetId,
    {
      ids: [path.serviceZoneId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    },
  );

  if (!result.isSuccess) {
    return result;
  }

  const [serviceZone]: ServiceZone[] = result.value.items;

  return serviceZone === undefined
    ? { code: 'service-zone-not-found', isSuccess: false }
    : { isSuccess: true, value: serviceZone };
}
