import { type GeoZoneToCreate } from './GeoZoneToCreate.js';

export type AddGeoZoneCommand = GeoZoneToCreate & { id: string };
