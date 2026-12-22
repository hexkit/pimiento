import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'fulfillment.geoZone.find',
})
export class GeoZoneFindQuery {
  public readonly ids: readonly string[] | undefined;
  public readonly serviceZoneIds: readonly string[] | undefined;

  constructor(properties: Partial<GeoZoneFindQuery>) {
    this.ids = properties.ids;
    this.serviceZoneIds = properties.serviceZoneIds;
  }
}
