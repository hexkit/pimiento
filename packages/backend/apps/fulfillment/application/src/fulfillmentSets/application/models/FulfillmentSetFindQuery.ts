import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type FulfillmentSetFindFilters } from './FulfillmentSetFindFilters.js';

@Query({
  identifier: 'fulfillment.fulfillmentSet.find',
})
export class FulfillmentSetFindQuery {
  public readonly filters: FulfillmentSetFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<FulfillmentSetFindQuery, 'filters'> &
      Partial<FulfillmentSetFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
