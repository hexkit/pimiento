'use server';

import {
  type FulfillmentSet,
  type FulfillmentSetPage,
} from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchFulfillmentSets } from '../server/fulfillmentSetHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchFulfillmentSetsByName(
  storeId: string,
  nameLike: string,
): Promise<HttpApiResult<FulfillmentSet[]>> {
  const result: HttpApiResult<FulfillmentSetPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<FulfillmentSetPage>> =>
      searchFulfillmentSets(accessToken, storeId, {
        nameLike,
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
      }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
