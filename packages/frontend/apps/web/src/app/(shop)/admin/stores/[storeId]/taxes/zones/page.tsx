import { type TaxZone } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { TaxZoneDirectory } from '../../../../../../../taxes/components/TaxZoneDirectory.tsx';
import { TAX_PAGE_SIZE } from '../../../../../../../taxes/models/taxAdministrationLimits.ts';
import { type TaxItemPage } from '../../../../../../../taxes/models/TaxItemPage.ts';
import { readTaxAdministrationResult } from '../../../../../../../taxes/server/readTaxAdministrationResult.ts';
import { searchTaxItems } from '../../../../../../../taxes/server/taxItemHttpApi.ts';

export const metadata: Metadata = {
  title: 'Tax zones',
};

export default async function AdminStoreTaxZonesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/taxes/zones'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const result: HttpApiResult<TaxItemPage<TaxZone>> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxItemPage<TaxZone>>> =>
      searchTaxItems(accessToken, storeId, 'taxZone', {
        page: readPageNumber(pageParameter),
        pageSize: TAX_PAGE_SIZE,
      }),
  );

  return (
    <TaxZoneDirectory
      storeId={storeId}
      taxZonePage={readTaxAdministrationResult(result)}
    />
  );
}
