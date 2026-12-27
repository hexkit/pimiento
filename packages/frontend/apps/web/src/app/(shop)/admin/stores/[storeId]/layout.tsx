import { type Store } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';
import { StoreWorkspace } from '../../../../../stores/components/StoreWorkspace.tsx';
import { findAdministeredStore } from '../../../../../stores/server/findAdministeredStore.ts';
import { readStoreAdministrationResult } from '../../../../../stores/server/readStoreAdministrationResult.ts';

export default async function AdminStoreLayout({
  children,
  params,
}: LayoutProps<'/admin/stores/[storeId]'>): Promise<React.JSX.Element> {
  const { storeId } = await params;
  const result: HttpApiResult<Store> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Store>> =>
      findAdministeredStore(accessToken, storeId),
  );

  return (
    <StoreWorkspace store={readStoreAdministrationResult(result)}>
      {children}
    </StoreWorkspace>
  );
}
