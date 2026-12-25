import 'server-only';

import { type Product, type ProductUpdate } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { updateProduct } from './productHttpApi.ts';

export async function saveProductUpdate(
  previousState: ProductFormState,
  formData: FormData,
  productUpdate: ProductUpdate | undefined,
): Promise<ProductFormState> {
  const result: HttpApiResult<Product> =
    productUpdate === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (accessToken: string): Promise<HttpApiResult<Product>> =>
            updateProduct(
              accessToken,
              readFormText(formData, 'storeId'),
              readFormText(formData, 'productId'),
              productUpdate,
            ),
        );

  if (result.isSuccess) {
    revalidatePath('/admin/stores/[storeId]/products', 'page');
    revalidatePath('/admin/stores/[storeId]/products/[productId]', 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ title }: Product): string => title,
  );
}
