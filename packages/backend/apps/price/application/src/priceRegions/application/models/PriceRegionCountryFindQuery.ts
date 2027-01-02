import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type PriceRegionCountryFindFilters } from './PriceRegionCountryFindFilters.js';

@Query({
  identifier: 'price.priceRegionCountry.find',
})
export class PriceRegionCountryFindQuery {
  public readonly filters: PriceRegionCountryFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<PriceRegionCountryFindQuery, 'filters'> &
      Partial<PriceRegionCountryFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
