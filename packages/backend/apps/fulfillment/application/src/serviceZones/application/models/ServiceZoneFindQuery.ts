import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type ServiceZoneFindFilters } from './ServiceZoneFindFilters.js';

@Query({
  identifier: 'fulfillment.serviceZone.find',
})
export class ServiceZoneFindQuery {
  public readonly filters: ServiceZoneFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<ServiceZoneFindQuery, 'filters'> &
      Partial<ServiceZoneFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
