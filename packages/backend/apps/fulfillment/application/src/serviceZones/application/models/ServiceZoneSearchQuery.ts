import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type NameSearch } from '../../../searches/application/models/NameSearch.js';

@Query({
  identifier: 'fulfillment.serviceZone.search',
})
export class ServiceZoneSearchQuery implements NameSearch {
  public readonly fulfillmentSetId: string;
  public readonly ids: readonly string[] | undefined;
  public readonly nameLike: string | undefined;
  public readonly page: number | undefined;
  public readonly pageSize: number | undefined;
  public readonly storeId: string;

  constructor(properties: ServiceZoneSearchQuery) {
    this.fulfillmentSetId = properties.fulfillmentSetId;
    this.ids = properties.ids;
    this.nameLike = properties.nameLike;
    this.page = properties.page;
    this.pageSize = properties.pageSize;
    this.storeId = properties.storeId;
  }
}
