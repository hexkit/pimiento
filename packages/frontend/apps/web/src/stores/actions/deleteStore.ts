'use server';

import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import { deleteStore as deleteStoreInHttpApi } from '../server/storeHttpApi.ts';

export async function deleteStore(
  _previousState: StoreChangeState,
  formData: FormData,
): Promise<StoreChangeState> {
  const storeId: string = readFormText(formData, 'storeId');
  const result: HttpApiResult<undefined> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<undefined>> =>
      deleteStoreInHttpApi(accessToken, storeId),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code };
  }

  redirect('/admin/stores');
}
