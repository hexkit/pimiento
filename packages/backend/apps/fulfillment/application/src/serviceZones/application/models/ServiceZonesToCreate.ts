import { type ServiceZoneToCreate } from './ServiceZoneToCreate.js';

export interface ServiceZonesToCreate {
  serviceZones: readonly ServiceZoneToCreate[];
  storeId: string;
}
