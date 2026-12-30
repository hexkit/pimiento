import {
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';
import { SearchX } from 'lucide-react';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { buildSearchQuery } from '../calculations/buildSearchQuery.ts';
import { SEARCH_PATH } from '../data/searchPath.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { SearchResultCard } from './SearchResultCard.tsx';

interface SearchResultsProps {
  criteria: SearchCriteria;
  resultPage: ProductSearchResultPage;
}

const FIRST_PAGE: number = 1;

export function SearchResults({
  criteria,
  resultPage,
}: SearchResultsProps): React.JSX.Element {
  const { hasNextPage, items, page }: ProductSearchResultPage = resultPage;

  return (
    <div className="space-y-6">
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-stone-200">
          <SearchX aria-hidden className="size-12 text-purple-400" />
          <div className="space-y-1" role="status">
            <p className="font-display text-xl font-bold">
              {describeEmptyPage(resultPage)}
            </p>
            <p className="text-sm text-stone-600">
              {hasNextPage
                ? 'Go to the next page to see more.'
                : 'Try other words, or remove a filter.'}
            </p>
          </div>
          <Link
            className={buildButtonClassName('secondary')}
            href={buildSearchHref({})}
          >
            See all products
          </Link>
        </div>
      ) : (
        <ul
          aria-label="Products"
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
        >
          {items.map((product: ProductSearchResult): React.JSX.Element => (
            <li key={product.id}>
              <SearchResultCard
                currencyCode={criteria.currencyCode}
                product={product}
              />
            </li>
          ))}
        </ul>
      )}
      <PageNavigation
        hasNextPage={hasNextPage}
        label="Result pages"
        page={page}
        path={SEARCH_PATH}
        query={buildSearchQuery(criteria)}
      />
    </div>
  );
}

function describeEmptyPage({
  hasNextPage,
  page,
}: ProductSearchResultPage): string {
  if (hasNextPage) {
    return 'These products are no longer sold';
  }

  return page > FIRST_PAGE ? 'There are no more products' : 'No products found';
}
