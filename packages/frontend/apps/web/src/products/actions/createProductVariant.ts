'use server';

import { type ProductVariant } from '@pimiento/backend-http';
import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildProductFormState } from '../calculations/buildProductFormState.ts';
import { omitNullProperties } from '../calculations/omitNullProperties.ts';
import { readProductVariantFields } from '../calculations/readProductVariantFields.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { type ProductVariantFields } from '../models/ProductVariantFields.ts';
import { createProductVariant as createProductVariantInHttpApi } from '../server/productVariantHttpApi.ts';

export async function createProductVariant(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const payload: ProductVariantFields | undefined =
    readProductVariantFields(formData);
  const result: HttpApiResult<ProductVariant> =
    payload === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (accessToken: string): Promise<HttpApiResult<ProductVariant>> =>
            createProductVariantInHttpApi(
              accessToken,
              readFormText(formData, 'storeId'),
              readFormText(formData, 'productId'),
              omitNullProperties(payload),
            ),
        );

  if (result.isSuccess) {
    revalidatePath('/admin/stores/[storeId]/products/[productId]', 'page');
  }

  return buildProductFormState(
    previousState,
    result,
    ({ title }: ProductVariant): string => title,
  );
}
