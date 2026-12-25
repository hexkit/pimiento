'use server';

import { type ProductCategory } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { omitNullProperties } from '../calculations/omitNullProperties.ts';
import { readProductCategoryFields } from '../calculations/readProductCategoryFields.ts';
import { type ProductCategoryFields } from '../models/ProductCategoryFields.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { createProductCategory as createProductCategoryInHttpApi } from '../server/productCategoryHttpApi.ts';

export async function createProductCategory(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const payload: ProductCategoryFields | undefined =
    readProductCategoryFields(formData);
  const result: HttpApiResult<ProductCategory> =
    payload === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (
            accessToken: string,
          ): Promise<HttpApiResult<ProductCategory>> =>
            createProductCategoryInHttpApi(
              accessToken,
              readFormText(formData, 'storeId'),
              omitNullProperties(payload),
            ),
        );

  if (result.isSuccess) {
    revalidatePath('/admin/stores/[storeId]/products/categories', 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ name }: ProductCategory): string => name,
  );
}
