import 'server-only';

import {
  type ProductCategory,
  type ProductCategoryCreation,
  type ProductCategoryPage,
  type ProductCategoryUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildProductCategoriesApiPath } from '../calculations/buildProductApiPath.ts';
import { buildProductSearchQuery } from '../calculations/buildProductSearchQuery.ts';
import { type ProductCategorySearchCriteria } from '../models/ProductCategorySearchCriteria.ts';

export async function createProductCategory(
  accessToken: string,
  storeId: string,
  productCategoryCreation: ProductCategoryCreation,
): Promise<HttpApiResult<ProductCategory>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ProductCategory>(
    httpApiUrl,
    buildProductCategoriesApiPath(storeId),
    productCategoryCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteProductCategory(
  accessToken: string,
  storeId: string,
  productCategoryId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildProductCategoriesApiPath(storeId)}/${encodeURIComponent(productCategoryId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchProductCategories(
  accessToken: string,
  storeId: string,
  criteria: ProductCategorySearchCriteria,
): Promise<HttpApiResult<ProductCategoryPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ProductCategoryPage>(
    httpApiUrl,
    `${buildProductCategoriesApiPath(storeId)}?${buildProductSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateProductCategory(
  accessToken: string,
  storeId: string,
  productCategoryId: string,
  productCategoryUpdate: ProductCategoryUpdate,
): Promise<HttpApiResult<ProductCategory>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ProductCategory>(
    httpApiUrl,
    `${buildProductCategoriesApiPath(storeId)}/${encodeURIComponent(productCategoryId)}`,
    productCategoryUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
