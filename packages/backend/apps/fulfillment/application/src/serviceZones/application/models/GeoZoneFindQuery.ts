import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type GeoZoneFindFilters } from './GeoZoneFindFilters.js';

@Query({
  identifier: 'fulfillment.geoZone.find',
})
export class GeoZoneFindQuery {
  public readonly filters: GeoZoneFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<GeoZoneFindQuery, 'filters'> & Partial<GeoZoneFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
