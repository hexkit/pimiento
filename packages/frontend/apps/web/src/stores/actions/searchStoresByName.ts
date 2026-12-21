'use server';

import { type Store, type StorePage } from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchStores } from '../server/storeHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchStoresByName(
  nameLike: string,
): Promise<HttpApiResult<Store[]>> {
  const result: HttpApiResult<StorePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StorePage>> =>
      searchStores(accessToken, {
        nameLike,
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
      }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
