'use server';

import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchStockLocations } from '../server/stockLocationHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchStockLocationsByName(
  storeId: string,
  nameLike: string,
): Promise<HttpApiResult<StockLocation[]>> {
  const result: HttpApiResult<StockLocationPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StockLocationPage>> =>
      searchStockLocations(accessToken, storeId, {
        nameLike,
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
      }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
