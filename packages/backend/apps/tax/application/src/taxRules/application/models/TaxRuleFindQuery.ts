import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type TaxRuleFindFilters } from './TaxRuleFindFilters.js';

@Query({
  identifier: 'tax.taxRule.find',
})
export class TaxRuleFindQuery {
  public readonly filters: TaxRuleFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<TaxRuleFindQuery, 'filters'> & Partial<TaxRuleFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
