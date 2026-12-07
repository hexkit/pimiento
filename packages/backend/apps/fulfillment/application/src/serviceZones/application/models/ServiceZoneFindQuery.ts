import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type GeoZoneInclusionFilter } from '../../domain/models/GeoZoneInclusionFilter.js';

@Query({
  identifier: 'fulfillment.serviceZone.find',
})
export class ServiceZoneFindQuery {
  public readonly ids: readonly string[] | undefined;
  public readonly includeGeoZones: GeoZoneInclusionFilter | undefined;

  constructor(
    properties: {
      ids?: readonly string[];
      includeGeoZones?: GeoZoneInclusionFilter;
    } = {},
  ) {
    this.ids = properties.ids;
    this.includeGeoZones = properties.includeGeoZones;
  }
}
