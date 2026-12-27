import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type TaxZoneFindFilters } from './TaxZoneFindFilters.js';

@Query({
  identifier: 'tax.taxZone.find',
})
export class TaxZoneFindQuery {
  public readonly filters: TaxZoneFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<TaxZoneFindQuery, 'filters'> & Partial<TaxZoneFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
