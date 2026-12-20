import { type GeoZoneToCreate } from './GeoZoneToCreate.js';

export interface ServiceZoneToCreate {
  fulfillmentSetId: string;
  geoZones: readonly GeoZoneToCreate[];
  name: string;
}
