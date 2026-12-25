import 'server-only';

import { type Product, type ProductPage } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchProducts } from './productHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findProduct(
  accessToken: string,
  storeId: string,
  productId: string,
): Promise<HttpApiResult<Product>> {
  const result: HttpApiResult<ProductPage> = await searchProducts(
    accessToken,
    storeId,
    {
      ids: [productId],
      page: FIRST_PAGE,
      pageSize: SINGLE_ITEM_PAGE_SIZE,
    },
  );

  if (!result.isSuccess) {
    return result;
  }

  const [product]: Product[] = result.value.items;

  return product === undefined
    ? { code: 'product-not-found', isSuccess: false }
    : { isSuccess: true, value: product };
}
