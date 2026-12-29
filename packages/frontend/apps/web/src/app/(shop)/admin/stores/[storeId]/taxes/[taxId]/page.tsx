import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { TaxOverview } from '../../../../../../../taxes/components/TaxOverview.tsx';
import { type TaxAdministration } from '../../../../../../../taxes/models/TaxAdministration.ts';
import { getTaxAdministration } from '../../../../../../../taxes/server/getTaxAdministration.ts';
import { readTaxAdministrationResult } from '../../../../../../../taxes/server/readTaxAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Tax',
};

export default async function AdminTaxPage({
  params,
}: PageProps<'/admin/stores/[storeId]/taxes/[taxId]'>): Promise<React.JSX.Element> {
  const { storeId, taxId } = await params;
  const result: HttpApiResult<TaxAdministration> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxAdministration>> =>
      getTaxAdministration(accessToken, storeId, taxId),
  );

  return (
    <TaxOverview taxAdministration={readTaxAdministrationResult(result)} />
  );
}
