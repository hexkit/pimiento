import { type GeoZoneInclusionFilter } from '../../domain/models/GeoZoneInclusionFilter.js';

export interface ServiceZoneFindFilters {
  readonly fulfillmentSetIds?: readonly string[] | undefined;
  readonly ids?: readonly string[] | undefined;
  readonly includeGeoZones?: GeoZoneInclusionFilter | undefined;
  readonly nameLike?: string | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
