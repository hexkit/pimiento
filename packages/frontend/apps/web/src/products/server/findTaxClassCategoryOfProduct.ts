import 'server-only';

import {
  type Product,
  type ProductCategory,
  type ProductCategoryPage,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findTaxClassCategoryOfProduct(
  accessToken: string,
  product: Product,
): Promise<HttpApiResult<ProductCategory | undefined>> {
  if (product.effectiveTaxClass === null) {
    return { isSuccess: true, value: undefined };
  }

  const result: HttpApiResult<ProductCategoryPage> =
    await searchProductCategories(accessToken, product.storeId, {
      ids: [product.effectiveTaxClass.productCategoryId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    });

  return result.isSuccess
    ? { isSuccess: true, value: result.value.items[0] }
    : result;
}
