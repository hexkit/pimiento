import { type ProductOptionPage } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { ProductOptionDirectory } from '../../../../../../../products/components/ProductOptionDirectory.tsx';
import { PRODUCT_OPTION_PAGE_SIZE } from '../../../../../../../products/models/productAdministrationLimits.ts';
import { searchProductOptions } from '../../../../../../../products/server/productOptionHttpApi.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Product options',
};

export default async function AdminStoreProductOptionsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/products/options'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const result: HttpApiResult<ProductOptionPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductOptionPage>> =>
      searchProductOptions(accessToken, storeId, {
        page: readPageNumber(pageParameter),
        pageSize: PRODUCT_OPTION_PAGE_SIZE,
      }),
  );

  return (
    <ProductOptionDirectory
      productOptionPage={readStoreAdministrationResult(result)}
      storeId={storeId}
    />
  );
}
