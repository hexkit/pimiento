import { type GeoZoneToCreate } from './GeoZoneToCreate.js';

export interface GeoZonesToAdd {
  fulfillmentSetId: string;
  geoZones: readonly GeoZoneToCreate[];
  serviceZoneId: string;
  storeId: string;
}
