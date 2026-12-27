import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type TaxRequirementFindFilters } from './TaxRequirementFindFilters.js';

@Query({
  identifier: 'tax.taxRequirement.find',
})
export class TaxRequirementFindQuery {
  public readonly filters: TaxRequirementFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<TaxRequirementFindQuery, 'filters'> &
      Partial<TaxRequirementFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
