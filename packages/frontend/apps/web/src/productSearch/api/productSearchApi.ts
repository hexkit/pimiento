import {
  type ProductSearch,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';

import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';

export async function searchPublishedProducts(
  httpApiUrl: string,
  productSearch: ProductSearch,
  storeId?: string,
): Promise<HttpApiResult<ProductSearchResultPage>> {
  return postToHttpApi<ProductSearchResultPage>(
    httpApiUrl,
    storeId === undefined
      ? '/v1/stores/products/searches'
      : `/v1/stores/${encodeURIComponent(storeId)}/products/searches`,
    productSearch,
  );
}
