import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type CartFindFilters } from './CartFindFilters.js';

@Query({
  identifier: 'cart.cart.find',
})
export class CartFindQuery {
  public readonly filters: CartFindFilters;
  public readonly pagination: Pagination;

  constructor(properties: CartFindQuery) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
