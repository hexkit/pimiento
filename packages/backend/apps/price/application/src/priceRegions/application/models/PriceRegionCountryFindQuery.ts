import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type PriceRegionCountryFindFilters } from './PriceRegionCountryFindFilters.js';

@Query({
  identifier: 'price.priceRegionCountry.find',
})
export class PriceRegionCountryFindQuery {
  public readonly filters: PriceRegionCountryFindFilters;

  constructor(properties: PriceRegionCountryFindQuery) {
    this.filters = properties.filters;
  }
}
