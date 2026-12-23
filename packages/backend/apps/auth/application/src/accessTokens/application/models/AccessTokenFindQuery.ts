import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type AccessTokenFindFilters } from './AccessTokenFindFilters.js';

@Query({
  identifier: 'auth.accessToken.find',
})
export class AccessTokenFindQuery {
  public readonly filters: AccessTokenFindFilters;

  constructor(properties: AccessTokenFindQuery) {
    this.filters = properties.filters;
  }
}
