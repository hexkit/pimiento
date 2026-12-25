import { type Metadata } from 'next';

import { readLiveSearchText } from '../../../../../../../common/calculations/readLiveSearchText.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { ProductTermDirectory } from '../../../../../../../products/components/ProductTermDirectory.tsx';
import { PRODUCT_TERM_PAGE_SIZE } from '../../../../../../../products/models/productAdministrationLimits.ts';
import { type ProductTermPage } from '../../../../../../../products/models/ProductTerm.ts';
import { searchProductTerms } from '../../../../../../../products/server/productTermHttpApi.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Product types',
};

export default async function AdminStoreProductTypesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/products/types'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter, valueLike: valueLikeParameter }] =
    await Promise.all([params, searchParams]);
  const valueLike: string | undefined =
    typeof valueLikeParameter === 'string'
      ? readLiveSearchText(valueLikeParameter)
      : undefined;
  const result: HttpApiResult<ProductTermPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductTermPage>> =>
      searchProductTerms(accessToken, storeId, 'type', {
        page: readPageNumber(pageParameter),
        pageSize: PRODUCT_TERM_PAGE_SIZE,
        ...(valueLike === undefined ? {} : { valueLike }),
      }),
  );

  return (
    <ProductTermDirectory
      kind="type"
      productTermPage={readStoreAdministrationResult(result)}
      storeId={storeId}
      valueLike={valueLike}
    />
  );
}
