'use server';

import {
  type ShippingProfile,
  type ShippingProfilePage,
} from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchShippingProfiles } from '../server/shippingProfileHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchShippingProfilesByName(
  storeId: string,
  nameLike: string,
): Promise<HttpApiResult<ShippingProfile[]>> {
  const result: HttpApiResult<ShippingProfilePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingProfilePage>> =>
      searchShippingProfiles(accessToken, storeId, {
        nameLike,
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
      }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
