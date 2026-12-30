import { type Metadata } from 'next';

import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { ProductOverview } from '../../../../../../../products/components/ProductOverview.tsx';
import { type ProductAdministration } from '../../../../../../../products/models/ProductAdministration.ts';
import { getProductAdministration } from '../../../../../../../products/server/getProductAdministration.ts';
import { readProductAdministrationResult } from '../../../../../../../products/server/readProductAdministrationResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';

export const metadata: Metadata = {
  title: 'Product',
};

export default async function AdminProductPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/products/[productId]'>): Promise<React.JSX.Element> {
  const [{ productId, storeId }, { categoryPage, page, tagPage }] =
    await Promise.all([params, searchParams]);
  const result: HttpApiResult<ProductAdministration> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<ProductAdministration>> =>
        getProductAdministration(accessToken, storeId, productId, {
          categoryPage: readPageNumber(categoryPage),
          tagPage: readPageNumber(tagPage),
          variantPage: readPageNumber(page),
        }),
    );

  return (
    <ProductOverview administration={readProductAdministrationResult(result)} />
  );
}
