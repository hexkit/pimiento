import {
  type ProductSearch,
  type ProductSearchPriceRange,
} from '@pimiento/backend-http';

import { parsePriceAmount } from '../../prices/calculations/parsePriceAmount.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { SEARCH_PAGE_SIZE } from '../models/searchLimits.ts';

export function buildProductSearch(criteria: SearchCriteria): ProductSearch {
  const priceRange: ProductSearchPriceRange | undefined =
    buildPriceRange(criteria);

  return {
    page: criteria.page,
    pageSize: SEARCH_PAGE_SIZE,
    ...(priceRange === undefined ? {} : { priceRange }),
    sort: buildSort(criteria),
    ...(criteria.text === '' ? {} : { text: criteria.text }),
  };
}

function buildPriceRange({
  currencyCode,
  maximumPrice,
  minimumPrice,
}: SearchCriteria): ProductSearchPriceRange | undefined {
  const maximum: ReturnType<typeof parsePriceAmount> =
    parsePriceAmount(maximumPrice);
  const minimum: ReturnType<typeof parsePriceAmount> =
    parsePriceAmount(minimumPrice);

  if (maximum === undefined && minimum === undefined) {
    return undefined;
  }

  return {
    currencyCode,
    ...(maximum === undefined ? {} : { maximum }),
    ...(minimum === undefined ? {} : { minimum }),
  };
}

function buildSort({
  currencyCode,
  sort,
}: SearchCriteria): NonNullable<ProductSearch['sort']> {
  switch (sort) {
    case 'price-asc':
      return { currencyCode, direction: 'asc', kind: 'price' };
    case 'price-desc':
      return { currencyCode, direction: 'desc', kind: 'price' };
    case 'relevance':
      return { kind: 'relevance' };
  }
}
