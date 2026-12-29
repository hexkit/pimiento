import { type TaxRequirement } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../../sessions/server/runWithSessionToken.ts';
import { TaxRequirementOverview } from '../../../../../../../../taxes/components/TaxRequirementOverview.tsx';
import { findTaxItem } from '../../../../../../../../taxes/server/findTaxItem.ts';
import { readTaxAdministrationResult } from '../../../../../../../../taxes/server/readTaxAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Tax requirement',
};

export default async function AdminTaxRequirementPage({
  params,
}: PageProps<'/admin/stores/[storeId]/taxes/requirements/[taxRequirementId]'>): Promise<React.JSX.Element> {
  const { storeId, taxRequirementId } = await params;
  const result: HttpApiResult<TaxRequirement> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxRequirement>> =>
      findTaxItem(accessToken, storeId, 'taxRequirement', taxRequirementId),
  );

  return (
    <TaxRequirementOverview
      taxRequirement={readTaxAdministrationResult(result)}
    />
  );
}
