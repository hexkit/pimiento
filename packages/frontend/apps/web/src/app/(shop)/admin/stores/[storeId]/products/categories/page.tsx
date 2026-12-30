import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { readProductCategoryListFilter } from '../../../../../../../products/calculations/readProductCategoryListFilter.ts';
import { ProductCategoryDirectory } from '../../../../../../../products/components/ProductCategoryDirectory.tsx';
import { type ProductCategoryAdministration } from '../../../../../../../products/models/ProductCategoryAdministration.ts';
import { type ProductCategoryListFilter } from '../../../../../../../products/models/ProductCategoryListFilter.ts';
import { getProductCategoryAdministration } from '../../../../../../../products/server/getProductCategoryAdministration.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Product categories',
};

export default async function AdminStoreProductCategoriesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/products/categories'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page, parent, search }] = await Promise.all([
    params,
    searchParams,
  ]);
  const filter: ProductCategoryListFilter = readProductCategoryListFilter({
    parent,
    search,
  });
  const result: HttpApiResult<ProductCategoryAdministration> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<ProductCategoryAdministration>> =>
        getProductCategoryAdministration(
          accessToken,
          storeId,
          readPageNumber(page),
          filter,
        ),
    );

  return (
    <ProductCategoryDirectory
      administration={readStoreAdministrationResult(result)}
      filter={filter}
      storeId={storeId}
    />
  );
}
