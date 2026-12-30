import { type SearchCriteria } from '../models/SearchCriteria.ts';

export const defaultSearchCriteria: SearchCriteria = {
  currencyCode: 'eur',
  maximumPrice: '',
  minimumPrice: '',
  page: 1,
  sort: 'relevance',
  storeId: undefined,
  text: '',
};
