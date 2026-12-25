'use server';

import { type ProductCategory } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { readProductCategoryFields } from '../calculations/readProductCategoryFields.ts';
import { type ProductCategoryFields } from '../models/ProductCategoryFields.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductCategory as updateProductCategoryInHttpApi } from '../server/productCategoryHttpApi.ts';

export async function updateProductCategory(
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
            updateProductCategoryInHttpApi(
              accessToken,
              readFormText(formData, 'storeId'),
              readFormText(formData, 'productCategoryId'),
              payload,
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
