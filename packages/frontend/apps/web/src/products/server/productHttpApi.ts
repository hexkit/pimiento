import 'server-only';

import {
  type Product,
  type ProductCreation,
  type ProductPage,
  type ProductUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildProductsApiPath } from '../calculations/buildProductApiPath.ts';
import { buildProductSearchQuery } from '../calculations/buildProductSearchQuery.ts';
import { type ProductSearchCriteria } from '../models/ProductSearchCriteria.ts';

export async function createProduct(
  accessToken: string,
  storeId: string,
  productCreation: ProductCreation,
): Promise<HttpApiResult<Product>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<Product>(
    httpApiUrl,
    buildProductsApiPath(storeId),
    productCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteProduct(
  accessToken: string,
  storeId: string,
  productId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildProductsApiPath(storeId)}/${encodeURIComponent(productId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchProducts(
  accessToken: string,
  storeId: string,
  criteria: ProductSearchCriteria,
): Promise<HttpApiResult<ProductPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ProductPage>(
    httpApiUrl,
    `${buildProductsApiPath(storeId)}?${buildProductSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateProduct(
  accessToken: string,
  storeId: string,
  productId: string,
  productUpdate: ProductUpdate,
): Promise<HttpApiResult<Product>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<Product>(
    httpApiUrl,
    `${buildProductsApiPath(storeId)}/${encodeURIComponent(productId)}`,
    productUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
