import { type TaxRequirement } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { TaxRequirementDirectory } from '../../../../../../../taxes/components/TaxRequirementDirectory.tsx';
import { TAX_PAGE_SIZE } from '../../../../../../../taxes/models/taxAdministrationLimits.ts';
import { type TaxItemPage } from '../../../../../../../taxes/models/TaxItemPage.ts';
import { readTaxAdministrationResult } from '../../../../../../../taxes/server/readTaxAdministrationResult.ts';
import { searchTaxItems } from '../../../../../../../taxes/server/taxItemHttpApi.ts';

export const metadata: Metadata = {
  title: 'Tax requirements',
};

export default async function AdminStoreTaxRequirementsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/taxes/requirements'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const result: HttpApiResult<TaxItemPage<TaxRequirement>> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<TaxItemPage<TaxRequirement>>> =>
        searchTaxItems(accessToken, storeId, 'taxRequirement', {
          page: readPageNumber(pageParameter),
          pageSize: TAX_PAGE_SIZE,
        }),
    );

  return (
    <TaxRequirementDirectory
      storeId={storeId}
      taxRequirementPage={readTaxAdministrationResult(result)}
    />
  );
}
