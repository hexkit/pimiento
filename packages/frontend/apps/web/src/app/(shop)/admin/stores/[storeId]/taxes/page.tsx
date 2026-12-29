import { type Tax, type TaxZone } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { combineHttpApiResults } from '../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { TaxDirectory } from '../../../../../../taxes/components/TaxDirectory.tsx';
import { TAX_PAGE_SIZE } from '../../../../../../taxes/models/taxAdministrationLimits.ts';
import { type TaxItemPage } from '../../../../../../taxes/models/TaxItemPage.ts';
import { listTaxItems } from '../../../../../../taxes/server/listTaxItems.ts';
import { readTaxAdministrationResult } from '../../../../../../taxes/server/readTaxAdministrationResult.ts';
import { searchTaxItems } from '../../../../../../taxes/server/taxItemHttpApi.ts';

export const metadata: Metadata = {
  title: 'Taxes',
};

type TaxesPageValues = [TaxItemPage<Tax>, TaxZone[]];

export default async function AdminStoreTaxesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/taxes'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const result: HttpApiResult<TaxesPageValues> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxesPageValues>> =>
      combineHttpApiResults<TaxesPageValues>(
        await Promise.all([
          searchTaxItems(accessToken, storeId, 'tax', {
            page: readPageNumber(pageParameter),
            pageSize: TAX_PAGE_SIZE,
          }),
          listTaxItems(accessToken, storeId, 'taxZone'),
        ]),
      ),
  );
  const [taxPage, taxZones]: TaxesPageValues =
    readTaxAdministrationResult(result);

  return (
    <TaxDirectory storeId={storeId} taxPage={taxPage} taxZones={taxZones} />
  );
}
