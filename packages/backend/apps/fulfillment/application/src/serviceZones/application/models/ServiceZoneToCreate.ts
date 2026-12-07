import { type GeoZoneToCreate } from './GeoZoneToCreate.js';

export interface ServiceZoneToCreate {
  geoZones: readonly GeoZoneToCreate[];
  name: string;
}
