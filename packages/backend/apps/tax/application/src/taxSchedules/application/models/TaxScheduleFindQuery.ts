import { type TaxScheduleFindFilters } from './TaxScheduleFindFilters.js';

export interface TaxScheduleFindQuery {
  readonly filters: TaxScheduleFindFilters;
  /** The calendar date whose tax rules are read. */
  readonly validOn: string;
}
