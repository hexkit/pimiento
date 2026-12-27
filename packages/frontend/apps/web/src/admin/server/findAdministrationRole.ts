import 'server-only';

import { type StorePage, type User } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { searchStores } from '../../stores/server/storeHttpApi.ts';
import { isAdminUser } from '../../users/calculations/isAdminUser.ts';
import { type AdministrationRole } from '../models/AdministrationRole.ts';

const FIRST_PAGE: number = 1;
const SINGLE_ITEM_PAGE_SIZE: number = 1;

export async function findAdministrationRole(
  user: User,
): Promise<HttpApiResult<AdministrationRole | undefined>> {
  if (isAdminUser(user)) {
    return { isSuccess: true, value: 'admin' };
  }

  const result: HttpApiResult<StorePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StorePage>> =>
      searchStores(accessToken, {
        page: FIRST_PAGE,
        pageSize: SINGLE_ITEM_PAGE_SIZE,
      }),
  );

  if (result.isSuccess) {
    return {
      isSuccess: true,
      value: result.value.items.length === 0 ? undefined : 'store-manager',
    };
  }

  return result.code === 'forbidden'
    ? { isSuccess: true, value: undefined }
    : result;
}
