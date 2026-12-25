'use server';

import { type Product, type ProductPage } from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchProducts } from '../server/productHttpApi.ts';

const FIRST_PAGE: number = 1;

export async function searchProductsByTitle(
  storeId: string,
  titleLike: string,
): Promise<HttpApiResult<Product[]>> {
  const result: HttpApiResult<ProductPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductPage>> =>
      searchProducts(accessToken, storeId, {
        page: FIRST_PAGE,
        pageSize: LIVE_SEARCH_RESULT_COUNT,
        titleLike,
      }),
  );

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
