'use server';

import { type Product } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { readProductCreation } from '../calculations/readProductCreation.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { createProduct as createProductInHttpApi } from '../server/productHttpApi.ts';

export async function createProduct(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const result: HttpApiResult<Product> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Product>> =>
      createProductInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readProductCreation(formData),
      ),
  );

  if (result.isSuccess) {
    revalidatePath('/admin/stores/[storeId]/products', 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ title }: Product): string => title,
  );
}
