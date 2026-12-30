import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';
import { SEARCH_PATH } from '../data/searchPath.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { buildSearchQuery } from './buildSearchQuery.ts';

/** The link to the first page of a search. */
export function buildSearchHref(
  criteria: Partial<Omit<SearchCriteria, 'page'>>,
): string {
  const query: string = new URLSearchParams(
    buildSearchQuery({ ...defaultSearchCriteria, ...criteria }),
  ).toString();

  return query === '' ? SEARCH_PATH : `${SEARCH_PATH}?${query}`;
}
