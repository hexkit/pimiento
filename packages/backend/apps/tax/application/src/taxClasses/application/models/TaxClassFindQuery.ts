import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type TaxClassFindFilters } from './TaxClassFindFilters.js';

@Query({
  identifier: 'tax.taxClass.find',
})
export class TaxClassFindQuery {
  public readonly filters: TaxClassFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<TaxClassFindQuery, 'filters'> & Partial<TaxClassFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
