import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreAdministrationOverview } from '../../../../../stores/components/StoreAdministrationOverview.tsx';
import { type StoreAdministration } from '../../../../../stores/models/StoreAdministration.ts';
import { getStoreAdministration } from '../../../../../stores/server/getStoreAdministration.ts';
import { readStoreAdministrationResult } from '../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Store',
};

export default async function AdminStorePage({
  params,
}: PageProps<'/admin/stores/[storeId]'>): Promise<React.JSX.Element> {
  const { storeId } = await params;
  const result: HttpApiResult<StoreAdministration> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<StoreAdministration>> =>
      getStoreAdministration(accessToken, storeId),
  );

  return (
    <StoreAdministrationOverview
      administration={readStoreAdministrationResult(result)}
    />
  );
}
