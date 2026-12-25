import 'server-only';

import {
  type ProductOption,
  type ProductOptionCreation,
  type ProductOptionPage,
  type ProductOptionUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildProductOptionsApiPath } from '../calculations/buildProductApiPath.ts';
import { buildProductSearchQuery } from '../calculations/buildProductSearchQuery.ts';
import { type ProductOptionSearchCriteria } from '../models/ProductOptionSearchCriteria.ts';

export async function createProductOption(
  accessToken: string,
  storeId: string,
  productOptionCreation: ProductOptionCreation,
): Promise<HttpApiResult<ProductOption>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ProductOption>(
    httpApiUrl,
    buildProductOptionsApiPath(storeId),
    productOptionCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteProductOption(
  accessToken: string,
  storeId: string,
  productOptionId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildProductOptionsApiPath(storeId)}/${encodeURIComponent(productOptionId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchProductOptions(
  accessToken: string,
  storeId: string,
  criteria: ProductOptionSearchCriteria,
): Promise<HttpApiResult<ProductOptionPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ProductOptionPage>(
    httpApiUrl,
    `${buildProductOptionsApiPath(storeId)}?${buildProductSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateProductOption(
  accessToken: string,
  storeId: string,
  productOptionId: string,
  productOptionUpdate: ProductOptionUpdate,
): Promise<HttpApiResult<ProductOption>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ProductOption>(
    httpApiUrl,
    `${buildProductOptionsApiPath(storeId)}/${encodeURIComponent(productOptionId)}`,
    productOptionUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
