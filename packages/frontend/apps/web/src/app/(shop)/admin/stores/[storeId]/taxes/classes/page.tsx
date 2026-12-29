import { type TaxClassPage } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { readLiveSearchText } from '../../../../../../../common/calculations/readLiveSearchText.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';
import { TaxClassDirectory } from '../../../../../../../taxes/components/TaxClassDirectory.tsx';
import { TAX_PAGE_SIZE } from '../../../../../../../taxes/models/taxAdministrationLimits.ts';
import { searchTaxClasses } from '../../../../../../../taxes/server/taxClassHttpApi.ts';

export const metadata: Metadata = {
  title: 'Tax classes',
};

export default async function AdminStoreTaxClassesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/taxes/classes'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter, nameLike: nameLikeParameter }] =
    await Promise.all([params, searchParams]);
  const nameLike: string | undefined =
    typeof nameLikeParameter === 'string'
      ? readLiveSearchText(nameLikeParameter)
      : undefined;
  const result: HttpApiResult<TaxClassPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<TaxClassPage>> =>
      searchTaxClasses(accessToken, storeId, {
        page: readPageNumber(pageParameter),
        pageSize: TAX_PAGE_SIZE,
        ...(nameLike === undefined ? {} : { nameLike }),
      }),
  );

  return (
    <TaxClassDirectory
      taxClassPage={readStoreAdministrationResult(result)}
      storeId={storeId}
      nameLike={nameLike}
    />
  );
}
