import 'server-only';

import {
  type ProductTagCreation,
  type ProductTagUpdate,
  type ProductTypeCreation,
  type ProductTypeUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';
import { buildProductTermsApiPath } from '../calculations/buildProductApiPath.ts';
import { buildProductSearchQuery } from '../calculations/buildProductSearchQuery.ts';
import {
  type ProductTerm,
  type ProductTermKind,
  type ProductTermPage,
} from '../models/ProductTerm.ts';
import { type ProductTermSearchCriteria } from '../models/ProductTermSearchCriteria.ts';

export async function createProductTerm(
  accessToken: string,
  storeId: string,
  kind: ProductTermKind,
  productTermCreation: ProductTagCreation | ProductTypeCreation,
): Promise<HttpApiResult<ProductTerm>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<ProductTerm>(
    httpApiUrl,
    buildProductTermsApiPath(storeId, kind),
    productTermCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteProductTerm(
  accessToken: string,
  storeId: string,
  kind: ProductTermKind,
  productTermId: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${buildProductTermsApiPath(storeId, kind)}/${encodeURIComponent(productTermId)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function searchProductTerms(
  accessToken: string,
  storeId: string,
  kind: ProductTermKind,
  criteria: ProductTermSearchCriteria,
): Promise<HttpApiResult<ProductTermPage>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<ProductTermPage>(
    httpApiUrl,
    `${buildProductTermsApiPath(storeId, kind)}?${buildProductSearchQuery(criteria)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateProductTerm(
  accessToken: string,
  storeId: string,
  kind: ProductTermKind,
  productTermId: string,
  productTermUpdate: ProductTagUpdate | ProductTypeUpdate,
): Promise<HttpApiResult<ProductTerm>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<ProductTerm>(
    httpApiUrl,
    `${buildProductTermsApiPath(storeId, kind)}/${encodeURIComponent(productTermId)}`,
    productTermUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
