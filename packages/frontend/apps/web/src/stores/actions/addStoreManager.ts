'use server';

import { revalidatePath } from 'next/cache';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import { addStoreManager as addStoreManagerInHttpApi } from '../server/storeHttpApi.ts';

export async function addStoreManager(
  _previousState: StoreChangeState,
  formData: FormData,
): Promise<StoreChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const userId: string = readFormText(formData, 'userId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      addStoreManagerInHttpApi(accessToken, storeId, userId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  revalidatePath('/admin/stores/[storeId]', 'page');

  return { failureCode: undefined };
}
