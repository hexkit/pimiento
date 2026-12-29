import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { ProductCategoryDirectory } from '../../../../../../../products/components/ProductCategoryDirectory.tsx';
import { type ProductCategoryAdministration } from '../../../../../../../products/models/ProductCategoryAdministration.ts';
import { getProductCategoryAdministration } from '../../../../../../../products/server/getProductCategoryAdministration.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readStoreAdministrationResult } from '../../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Product categories',
};

export default async function AdminStoreProductCategoriesPage({
  params,
}: PageProps<'/admin/stores/[storeId]/products/categories'>): Promise<React.JSX.Element> {
  const { storeId } = await params;
  const result: HttpApiResult<ProductCategoryAdministration> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<ProductCategoryAdministration>> =>
        getProductCategoryAdministration(accessToken, storeId),
    );

  return (
    <ProductCategoryDirectory
      administration={readStoreAdministrationResult(result)}
      storeId={storeId}
    />
  );
}
