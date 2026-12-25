'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deleteProductVariant as deleteProductVariantInHttpApi } from '../server/productVariantHttpApi.ts';

export async function deleteProductVariant(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteProductVariantInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'productId'),
        readFormText(formData, 'productVariantId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/products/[productId]', 'page');

  return { failureCode: undefined };
}
