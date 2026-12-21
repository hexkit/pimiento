'use server';

import { type Store } from '@pimiento/backend-http';
import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type StoreCreationState } from '../models/StoreCreationState.ts';
import { createStore as createStoreInHttpApi } from '../server/storeHttpApi.ts';

export async function createStore(
  _previousState: StoreCreationState,
  formData: FormData,
): Promise<StoreCreationState> {
  const name: string = readFormText(formData, 'name');
  const result: HttpApiResult<Store> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Store>> =>
      createStoreInHttpApi(accessToken, { name }),
  );

  if (!result.isSuccess) {
    return { failureCode: result.code, name };
  }

  redirect(`/admin/stores/${encodeURIComponent(result.value.id)}`);
}
