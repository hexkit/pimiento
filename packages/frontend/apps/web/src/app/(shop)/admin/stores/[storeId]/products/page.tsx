import { type ProductPage, type ProductStatus } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { readProductStatus } from '../../../../../../products/calculations/readProductStatus.ts';
import { ProductDirectory } from '../../../../../../products/components/ProductDirectory.tsx';
import { PRODUCT_PAGE_SIZE } from '../../../../../../products/models/productAdministrationLimits.ts';
import { searchProducts } from '../../../../../../products/server/productHttpApi.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Products',
};

export default async function AdminStoreProductsPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/products'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter, status: statusParameter }] =
    await Promise.all([params, searchParams]);
  const status: ProductStatus | undefined = readProductStatus(statusParameter);
  const result: HttpApiResult<ProductPage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductPage>> =>
      searchProducts(accessToken, storeId, {
        page: readPageNumber(pageParameter),
        pageSize: PRODUCT_PAGE_SIZE,
        ...(status === undefined ? {} : { statuses: [status] }),
      }),
  );

  return (
    <ProductDirectory
      productPage={readStoreAdministrationResult(result)}
      status={status}
      storeId={storeId}
    />
  );
}
