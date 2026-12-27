import { type User } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreAdministrationOverview } from '../../../../../stores/components/StoreAdministrationOverview.tsx';
import { type StoreAdministration } from '../../../../../stores/models/StoreAdministration.ts';
import { getStoreAdministration } from '../../../../../stores/server/getStoreAdministration.ts';
import { readStoreAdministrationResult } from '../../../../../stores/server/readStoreAdministrationResult.ts';
import { isAdminUser } from '../../../../../users/calculations/isAdminUser.ts';
import { requireCurrentUser } from '../../../../../users/server/requireCurrentUser.ts';

export const metadata: Metadata = {
  title: 'Store',
};

export default async function AdminStorePage({
  params,
}: PageProps<'/admin/stores/[storeId]'>): Promise<React.JSX.Element> {
  const { storeId } = await params;
  const user: User = await requireCurrentUser();
  const result: HttpApiResult<StoreAdministration> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StoreAdministration>> =>
      getStoreAdministration(accessToken, storeId, isAdminUser(user)),
  );

  return (
    <StoreAdministrationOverview
      administration={readStoreAdministrationResult(result)}
    />
  );
}
