import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';
import { type Pagination } from '@pimiento/backend-common';

import { type CartShippingOptionFindFilters } from './CartShippingOptionFindFilters.js';

@Query({
  identifier: 'cart.cartShippingOption.find',
})
export class CartShippingOptionFindQuery {
  public readonly filters: CartShippingOptionFindFilters;
  public readonly pagination: Pagination | undefined;

  constructor(properties: CartShippingOptionFindQuery) {
    this.filters = properties.filters;
    this.pagination = properties.pagination;
  }
}
