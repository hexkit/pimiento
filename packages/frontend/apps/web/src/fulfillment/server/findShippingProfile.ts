import 'server-only';

import {
  type ShippingProfile,
  type ShippingProfilePage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchShippingProfiles } from './shippingProfileHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findShippingProfile(
  accessToken: string,
  storeId: string,
  shippingProfileId: string,
): Promise<HttpApiResult<ShippingProfile>> {
  const result: HttpApiResult<ShippingProfilePage> =
    await searchShippingProfiles(accessToken, storeId, {
      ids: [shippingProfileId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    });

  if (!result.isSuccess) {
    return result;
  }

  const [shippingProfile]: ShippingProfile[] = result.value.items;

  return shippingProfile === undefined
    ? { code: 'shipping-profile-not-found', isSuccess: false }
    : { isSuccess: true, value: shippingProfile };
}
