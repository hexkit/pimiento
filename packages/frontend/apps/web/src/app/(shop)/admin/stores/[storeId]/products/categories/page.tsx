import { type ProductCategory } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { ProductCategoryDirectory } from '../../../../../../../products/components/ProductCategoryDirectory.tsx';
import { listProductCategories } from '../../../../../../../products/server/listProductCategories.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Product categories',
};

export default async function AdminStoreProductCategoriesPage({
  params,
}: PageProps<'/admin/stores/[storeId]/products/categories'>): Promise<React.JSX.Element> {
  const { storeId } = await params;
  const result: HttpApiResult<ProductCategory[]> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ProductCategory[]>> =>
      listProductCategories(accessToken, storeId),
  );

  return (
    <ProductCategoryDirectory
      categories={readStoreAdministrationResult(result)}
      storeId={storeId}
    />
  );
}
