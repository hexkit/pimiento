import { type SearchSort } from './SearchSort.ts';

export interface SearchCriteria {
  currencyCode: string;
  maximumPrice: string;
  minimumPrice: string;
  page: number;
  sort: SearchSort;
  storeId: string | undefined;
  text: string;
}
