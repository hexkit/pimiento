'use server';

import {
  type ProductOption,
  type ProductOptionUpdate,
} from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { readProductOptionUpdate } from '../calculations/readProductOptionUpdate.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProductOption as updateProductOptionInHttpApi } from '../server/productOptionHttpApi.ts';

export async function updateProductOption(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const payload: ProductOptionUpdate | undefined =
    readProductOptionUpdate(formData);
  const result: HttpApiResult<ProductOption> =
    payload === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (accessToken: string): Promise<HttpApiResult<ProductOption>> =>
            updateProductOptionInHttpApi(
              accessToken,
              readFormText(formData, 'storeId'),
              readFormText(formData, 'productOptionId'),
              payload,
            ),
        );

  if (result.isSuccess) {
    revalidatePath('/admin/stores/[storeId]/products/options', 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ title }: ProductOption): string => title,
  );
}
