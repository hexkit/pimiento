import 'server-only';

import {
  type PublishedProduct,
  type PublishedProductPage,
  type PublishedProductVariant,
  type PublishedProductVariantPage,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';

export async function findPublishedProduct(
  storeId: string,
  productId: string,
): Promise<HttpApiResult<PublishedProduct>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const result: HttpApiResult<PublishedProductPage> =
    await getFromHttpApi<PublishedProductPage>(
      httpApiUrl,
      `/v1/stores/${encodeURIComponent(storeId)}/published-products?ids=${encodeURIComponent(productId)}`,
    );

  if (!result.isSuccess) {
    return result;
  }

  const [product]: PublishedProduct[] = result.value.items;

  return product === undefined
    ? { code: 'product-not-found', isSuccess: false }
    : { isSuccess: true, value: product };
}

export async function listPublishedProductVariants(
  storeId: string,
  productId: string,
): Promise<HttpApiResult<PublishedProductVariant[]>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return readEveryHttpApiPage(async (page: number, pageSize: number) =>
    getFromHttpApi<PublishedProductVariantPage>(
      httpApiUrl,
      `/v1/stores/${encodeURIComponent(storeId)}/published-products/${encodeURIComponent(productId)}/variants?page=${page.toString()}&pageSize=${pageSize.toString()}`,
    ),
  );
}
