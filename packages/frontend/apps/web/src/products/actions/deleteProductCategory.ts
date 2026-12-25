'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deleteProductCategory as deleteProductCategoryInHttpApi } from '../server/productCategoryHttpApi.ts';

export async function deleteProductCategory(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteProductCategoryInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'productCategoryId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/products/categories', 'page');

  return { failureCode: undefined };
}
