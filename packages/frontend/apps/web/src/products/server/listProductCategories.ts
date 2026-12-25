import 'server-only';

import { type ProductCategory } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

export async function listProductCategories(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<ProductCategory[]>> {
  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    searchProductCategories(accessToken, storeId, { page, pageSize }),
  );
}
