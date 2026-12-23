import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ShippingProfileFindFilters } from './ShippingProfileFindFilters.js';

@Query({
  identifier: 'fulfillment.shippingProfile.find',
})
export class ShippingProfileFindQuery {
  public readonly filters: ShippingProfileFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ShippingProfileFindQuery, 'filters'> &
      Partial<ShippingProfileFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
