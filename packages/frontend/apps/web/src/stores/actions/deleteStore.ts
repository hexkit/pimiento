'use server';

import { type StorePage } from '@pimiento/backend-http';
import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';
import {
  deleteStore as deleteStoreInHttpApi,
  searchStores,
} from '../server/storeHttpApi.ts';

const ACCOUNT_PATH: string = '/account';
const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;
const STORES_PATH: string = '/admin/stores';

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

  redirect((await isStoreListForbidden()) ? ACCOUNT_PATH : STORES_PATH);
}

async function isStoreListForbidden(): Promise<boolean> {
  const result: HttpApiResult<StorePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StorePage>> =>
      searchStores(accessToken, {
        page: FIRST_PAGE,
        pageSize: SINGLE_ITEM_PAGE_SIZE,
      }),
  );

  return !result.isSuccess && result.code === 'forbidden';
}
