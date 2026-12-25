import 'server-only';

import {
  type Product,
  type ProductOption,
  type ProductOptionSelection,
} from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { searchProductOptions } from './productOptionHttpApi.ts';

export async function listOptionsOfProduct(
  accessToken: string,
  product: Product,
): Promise<HttpApiResult<ProductOption[]>> {
  if (product.options.length === 0) {
    return { isSuccess: true, value: [] };
  }

  const optionIds: string[] = product.options.map(
    ({ optionId }: ProductOptionSelection): string => optionId,
  );
  const result: HttpApiResult<ProductOption[]> = await readEveryHttpApiPage(
    async (page: number, pageSize: number) =>
      searchProductOptions(accessToken, product.storeId, {
        ids: optionIds,
        page,
        pageSize,
      }),
  );

  return result.isSuccess
    ? {
        isSuccess: true,
        value: [...result.value].sort(
          (first: ProductOption, second: ProductOption): number =>
            optionIds.indexOf(first.id) - optionIds.indexOf(second.id),
        ),
      }
    : result;
}
