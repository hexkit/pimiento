'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import { removeStoreManager as removeStoreManagerInHttpApi } from '../server/storeHttpApi.ts';

export async function removeStoreManager(
  _previousState: StoreChangeState,
  formData: FormData,
): Promise<StoreChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const userId: string = readFormText(formData, 'userId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      removeStoreManagerInHttpApi(accessToken, storeId, userId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]', 'page');

  return { failureCode: undefined };
}
