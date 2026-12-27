import { type StorePage, type User } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../stores/calculations/readPageNumber.ts';
import { StoreDirectory } from '../../../../stores/components/StoreDirectory.tsx';
import { STORE_PAGE_SIZE } from '../../../../stores/models/storeAdministrationLimits.ts';
import { readStoreAdministrationResult } from '../../../../stores/server/readStoreAdministrationResult.ts';
import { searchStores } from '../../../../stores/server/storeHttpApi.ts';
import { isAdminUser } from '../../../../users/calculations/isAdminUser.ts';
import { requireCurrentUser } from '../../../../users/server/requireCurrentUser.ts';

export const metadata: Metadata = {
  title: 'Stores',
};

export default async function AdminStoresPage({
  searchParams,
}: PageProps<'/admin/stores'>): Promise<React.JSX.Element> {
  const { page: pageParameter } = await searchParams;
  const user: User = await requireCurrentUser();
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<StorePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StorePage>> =>
      searchStores(accessToken, { page, pageSize: STORE_PAGE_SIZE }),
  );

  return (
    <StoreDirectory
      isAdmin={isAdminUser(user)}
      storePage={readStoreAdministrationResult(result)}
    />
  );
}
