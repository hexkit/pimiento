import 'server-only';

import { type Store, type StorePage } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchStores } from './storeHttpApi.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findAdministeredStore(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<Store>> {
  const result: HttpApiResult<StorePage> = await searchStores(accessToken, {
    ids: [storeId],
    page: FIRST_PAGE,
    pageSize: SINGLE_ITEM_PAGE_SIZE,
  });

  if (!result.isSuccess) {
    return result;
  }

  const [store]: Store[] = result.value.items;

  return store === undefined
    ? { code: 'store-not-found', isSuccess: false }
    : { isSuccess: true, value: store };
}
