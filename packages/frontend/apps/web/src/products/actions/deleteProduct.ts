'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deleteProduct as deleteProductInHttpApi } from '../server/productHttpApi.ts';

export async function deleteProduct(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteProductInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'productId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/products', 'page');

  return { failureCode: undefined };
}
