import { type LowestPriceFilter } from './LowestPriceFilter.js';

export interface IndexedProductFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly lowestPrice?: LowestPriceFilter | undefined;
  readonly storeIds?: readonly string[] | undefined;
  readonly text?: string | undefined;
}
