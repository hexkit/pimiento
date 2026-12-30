import { type ProductSearchResultPage } from '@pimiento/backend-http';
import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

import { type WebEnvironment } from '../../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../../environment/server/readWebEnvironment.ts';
import { type HttpApiResult } from '../../../http/models/HttpApiResult.ts';
import { searchPublishedProducts } from '../../../productSearch/api/productSearchApi.ts';
import { buildProductSearch } from '../../../productSearch/calculations/buildProductSearch.ts';
import { readSearchCriteria } from '../../../productSearch/calculations/readSearchCriteria.ts';
import { SearchOverview } from '../../../productSearch/components/SearchOverview.tsx';
import { type SearchCriteria } from '../../../productSearch/models/SearchCriteria.ts';

export const metadata: Metadata = {
  title: 'Search products',
};

export default async function SearchPage({
  searchParams,
}: PageProps<'/search'>): Promise<React.JSX.Element> {
  const criteria: SearchCriteria = readSearchCriteria(await searchParams);
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();
  const result: HttpApiResult<ProductSearchResultPage> =
    await searchPublishedProducts(
      httpApiUrl,
      buildProductSearch(criteria),
      criteria.storeId,
    );

  if (!result.isSuccess && result.code === 'store-not-found') {
    notFound();
  }

  return <SearchOverview criteria={criteria} result={result} />;
}
