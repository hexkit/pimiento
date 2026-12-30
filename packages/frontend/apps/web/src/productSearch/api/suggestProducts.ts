import {
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';

import { LIVE_SEARCH_RESULT_COUNT } from '../../common/models/liveSearchLimits.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchPublishedProducts } from './productSearchApi.ts';

export async function suggestProducts(
  httpApiUrl: string,
  text: string,
): Promise<HttpApiResult<ProductSearchResult[]>> {
  const result: HttpApiResult<ProductSearchResultPage> =
    await searchPublishedProducts(httpApiUrl, {
      pageSize: LIVE_SEARCH_RESULT_COUNT,
      text,
    });

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items }
    : result;
}
