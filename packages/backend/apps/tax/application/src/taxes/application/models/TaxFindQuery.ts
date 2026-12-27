import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type TaxFindFilters } from './TaxFindFilters.js';

@Query({
  identifier: 'tax.tax.find',
})
export class TaxFindQuery {
  public readonly filters: TaxFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<TaxFindQuery, 'filters'> & Partial<TaxFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
