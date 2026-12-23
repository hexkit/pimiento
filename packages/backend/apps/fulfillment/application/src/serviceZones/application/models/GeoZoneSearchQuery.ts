import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type PageRequest } from '../../../searches/application/models/PageRequest.js';

@Query({
  identifier: 'fulfillment.geoZone.search',
})
export class GeoZoneSearchQuery implements PageRequest {
  public readonly fulfillmentSetId: string;
  public readonly page: number | undefined;
  public readonly pageSize: number | undefined;
  public readonly serviceZoneId: string;
  public readonly storeId: string;

  constructor(properties: GeoZoneSearchQuery) {
    this.fulfillmentSetId = properties.fulfillmentSetId;
    this.page = properties.page;
    this.pageSize = properties.pageSize;
    this.serviceZoneId = properties.serviceZoneId;
    this.storeId = properties.storeId;
  }
}
