import 'server-only';

import {
  type Store,
  type StoreManager,
  type StoreManagerList,
  type User,
  type UserPage,
} from '@pimiento/backend-http';

import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { searchUsersByIds } from '../../users/server/userSearchHttpApi.ts';
import { buildStoreManagerProfiles } from '../calculations/buildStoreManagerProfiles.ts';
import { chunkUserIds } from '../calculations/chunkUserIds.ts';
import { type StoreAdministration } from '../models/StoreAdministration.ts';
import { MAXIMUM_USER_IDS_PER_SEARCH } from '../models/storeAdministrationLimits.ts';
import { findAdministeredStore } from './findAdministeredStore.ts';
import { listStoreManagers } from './storeHttpApi.ts';

export async function getStoreAdministration(
  accessToken: string,
  storeId: string,
  isAdmin: boolean,
): Promise<HttpApiResult<StoreAdministration>> {
  return isAdmin
    ? getStoreWithManagers(accessToken, storeId)
    : getStoreWithoutManagers(accessToken, storeId);
}

async function getStoreWithoutManagers(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<StoreAdministration>> {
  const storeResult: HttpApiResult<Store> = await findAdministeredStore(
    accessToken,
    storeId,
  );

  return storeResult.isSuccess
    ? {
        isSuccess: true,
        value: { managers: undefined, store: storeResult.value },
      }
    : storeResult;
}

async function getStoreWithManagers(
  accessToken: string,
  storeId: string,
): Promise<HttpApiResult<StoreAdministration>> {
  const [storeResult, managerListResult]: [
    HttpApiResult<Store>,
    HttpApiResult<StoreManagerList>,
  ] = await Promise.all([
    findAdministeredStore(accessToken, storeId),
    listStoreManagers(accessToken, storeId),
  ]);

  if (!storeResult.isSuccess) {
    return storeResult;
  }

  if (!managerListResult.isSuccess) {
    return managerListResult;
  }

  const { managers }: StoreManagerList = managerListResult.value;
  const usersResult: HttpApiResult<User[]> = await findManagerUsers(
    accessToken,
    managers,
  );

  if (!usersResult.isSuccess) {
    return usersResult;
  }

  return {
    isSuccess: true,
    value: {
      managers: buildStoreManagerProfiles(managers, usersResult.value),
      store: storeResult.value,
    },
  };
}

async function findManagerUsers(
  accessToken: string,
  managers: readonly StoreManager[],
): Promise<HttpApiResult<User[]>> {
  const userIdChunks: string[][] = chunkUserIds(
    managers.map((manager: StoreManager): string => manager.userId),
    MAXIMUM_USER_IDS_PER_SEARCH,
  );

  const userPageResults: HttpApiResult<UserPage>[] = await Promise.all(
    userIdChunks.map(
      async (userIds: string[]): Promise<HttpApiResult<UserPage>> =>
        searchUsersByIds(accessToken, userIds),
    ),
  );

  const failure: HttpApiFailure | undefined = userPageResults.find(
    (result: HttpApiResult<UserPage>): result is HttpApiFailure =>
      !result.isSuccess,
  );

  if (failure !== undefined) {
    return failure;
  }

  return {
    isSuccess: true,
    value: userPageResults.flatMap((result: HttpApiResult<UserPage>): User[] =>
      result.isSuccess ? result.value.items : [],
    ),
  };
}
