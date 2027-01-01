import { type SeedServiceZone } from './SeedServiceZone.js';

export interface SeedFulfillmentSet {
  name: string;
  serviceZones: readonly SeedServiceZone[];
  stockLocationName: string;
}
