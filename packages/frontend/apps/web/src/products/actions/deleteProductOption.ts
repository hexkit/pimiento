'use server';

import { revalidatePath } from 'next/cache';

import { type DeletionState } from '../../common/models/DeletionState.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { deleteProductOption as deleteProductOptionInHttpApi } from '../server/productOptionHttpApi.ts';

export async function deleteProductOption(
  _previousState: DeletionState,
  formData: FormData,
): Promise<DeletionState> {
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteProductOptionInHttpApi(
        accessToken,
        readFormText(formData, 'storeId'),
        readFormText(formData, 'productOptionId'),
      ),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]/products/options', 'page');

  return { failureCode: undefined };
}
