import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type UserFindFilters } from './UserFindFilters.js';

@Query({
  identifier: 'auth.user.find',
})
export class UserFindQuery {
  public readonly filters: UserFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(
    properties: Pick<UserFindQuery, 'filters'> & Partial<UserFindQuery>,
  ) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
