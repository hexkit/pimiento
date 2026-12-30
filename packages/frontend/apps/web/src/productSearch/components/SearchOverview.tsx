import {
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';

import { Alert } from '../../common/components/Alert.tsx';
import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildCurrencyChoices } from '../calculations/buildCurrencyChoices.ts';
import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { ActiveFilters } from './ActiveFilters.tsx';
import { SearchFilters } from './SearchFilters.tsx';
import { SearchResults } from './SearchResults.tsx';

interface SearchOverviewProps {
  criteria: SearchCriteria;
  result: HttpApiResult<ProductSearchResultPage>;
}

export function SearchOverview({
  criteria,
  result,
}: SearchOverviewProps): React.JSX.Element {
  const products: ProductSearchResult[] = result.isSuccess
    ? result.value.items
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight wrap-anywhere">
          {criteria.text === '' ? (
            'All products'
          ) : (
            <>
              Results for{' '}
              <span className="text-pepper-600">“{criteria.text}”</span>
            </>
          )}
        </h1>
        <ActiveFilters
          criteria={criteria}
          storeName={products[0]?.store.name}
        />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[17rem_1fr]">
        <SearchFilters
          criteria={criteria}
          currencyChoices={buildCurrencyChoices(
            criteria.currencyCode,
            products,
          )}
          key={buildSearchHref(criteria)}
        />
        {result.isSuccess ? (
          <SearchResults criteria={criteria} resultPage={result.value} />
        ) : (
          <Alert tone="error">
            <p>{describeHttpApiFailure(result.code)}</p>
          </Alert>
        )}
      </div>
    </div>
  );
}
