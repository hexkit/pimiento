import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type PriceRegionFindFilters } from './PriceRegionFindFilters.js';

@Query({
  identifier: 'price.priceRegion.find',
})
export class PriceRegionFindQuery {
  public readonly filters: PriceRegionFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<PriceRegionFindQuery, 'filters'> &
      Partial<PriceRegionFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
