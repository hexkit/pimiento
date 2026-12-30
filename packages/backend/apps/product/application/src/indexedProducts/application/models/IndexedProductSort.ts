export interface RelevanceSort {
  readonly kind: 'relevance';
}

export interface LowestPriceSort {
  readonly currencyCode: string;
  readonly direction: 'asc' | 'desc';
  readonly kind: 'lowestPrice';
}

export type IndexedProductSort = LowestPriceSort | RelevanceSort;
