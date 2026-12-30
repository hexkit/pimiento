import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';

export function buildSearchQuery(
  criteria: Omit<SearchCriteria, 'page'>,
): Record<string, string> {
  return {
    ...(criteria.text === '' ? {} : { q: criteria.text }),
    ...(criteria.storeId === undefined ? {} : { store: criteria.storeId }),
    ...(criteria.sort === defaultSearchCriteria.sort
      ? {}
      : { sort: criteria.sort }),
    ...(criteria.currencyCode === defaultSearchCriteria.currencyCode
      ? {}
      : { currency: criteria.currencyCode }),
    ...(criteria.minimumPrice === '' ? {} : { min: criteria.minimumPrice }),
    ...(criteria.maximumPrice === '' ? {} : { max: criteria.maximumPrice }),
  };
}
