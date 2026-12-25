'use server';

import {
  type ProductOption,
  type ProductOptionCreation,
} from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { readProductOptionCreation } from '../calculations/readProductOptionCreation.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { createProductOption as createProductOptionInHttpApi } from '../server/productOptionHttpApi.ts';

export async function createProductOption(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const payload: ProductOptionCreation | undefined = readProductOptionCreation(
    formData,
    'title',
    'values',
  );
  const result: HttpApiResult<ProductOption> =
    payload === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (accessToken: string): Promise<HttpApiResult<ProductOption>> =>
            createProductOptionInHttpApi(
              accessToken,
              readFormText(formData, 'storeId'),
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
