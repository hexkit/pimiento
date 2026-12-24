import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ShippingOptionFindFilters } from './ShippingOptionFindFilters.js';

@Query({
  identifier: 'fulfillment.shippingOption.find',
})
export class ShippingOptionFindQuery {
  public readonly filters: ShippingOptionFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ShippingOptionFindQuery, 'filters'> &
      Partial<ShippingOptionFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
