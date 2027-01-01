import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type StockLocationFindFilters } from './StockLocationFindFilters.js';

@Query({
  identifier: 'fulfillment.stockLocation.find',
})
export class StockLocationFindQuery {
  public readonly filters: StockLocationFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<StockLocationFindQuery, 'filters'> &
      Partial<StockLocationFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
