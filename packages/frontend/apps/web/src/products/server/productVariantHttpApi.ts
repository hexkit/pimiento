import 'server-only';

import {
  type ProductVariant,
  type ProductVariantCreation,
  type ProductVariantPage,
  type ProductVariantUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildProductVariantsApiPath } from '../calculations/buildProductApiPath.ts';
import { buildProductSearchQuery } from '../calculations/buildProductSearchQuery.ts';
import { type ProductVariantSearchCriteria } from '../models/ProductVariantSearchCriteria.ts';

export async function createProductVariant(
  accessToken: string,
  storeId: string,
  productId: string,
  productVariantCreation: ProductVariantCreation,
): Promise<HttpApiResult<ProductVariant>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ProductVariant>(
    httpApiUrl,
    buildProductVariantsApiPath(storeId, productId),
    productVariantCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteProductVariant(
  accessToken: string,
  storeId: string,
  productId: string,
  productVariantId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildProductVariantsApiPath(storeId, productId)}/${encodeURIComponent(productVariantId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchProductVariants(
  accessToken: string,
  storeId: string,
  productId: string,
  criteria: ProductVariantSearchCriteria,
): Promise<HttpApiResult<ProductVariantPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ProductVariantPage>(
    httpApiUrl,
    `${buildProductVariantsApiPath(storeId, productId)}?${buildProductSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateProductVariant(
  accessToken: string,
  storeId: string,
  productId: string,
  productVariantId: string,
  productVariantUpdate: ProductVariantUpdate,
): Promise<HttpApiResult<ProductVariant>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ProductVariant>(
    httpApiUrl,
    `${buildProductVariantsApiPath(storeId, productId)}/${encodeURIComponent(productVariantId)}`,
    productVariantUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
