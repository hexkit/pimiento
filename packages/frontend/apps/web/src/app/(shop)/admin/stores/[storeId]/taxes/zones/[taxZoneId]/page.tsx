import { type TaxZone } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../../sessions/server/runWithSessionToken.ts';
import { TaxZoneOverview } from '../../../../../../../../taxes/components/TaxZoneOverview.tsx';
import { findTaxItem } from '../../../../../../../../taxes/server/findTaxItem.ts';
import { readTaxAdministrationResult } from '../../../../../../../../taxes/server/readTaxAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Tax zone',
};

export default async function AdminTaxZonePage({
  params,
}: PageProps<'/admin/stores/[storeId]/taxes/zones/[taxZoneId]'>): Promise<React.JSX.Element> {
  const { storeId, taxZoneId } = await params;
  const result: HttpApiResult<TaxZone> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxZone>> =>
      findTaxItem(accessToken, storeId, 'taxZone', taxZoneId),
  );

  return <TaxZoneOverview taxZone={readTaxAdministrationResult(result)} />;
}
