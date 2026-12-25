import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';

import { type SeedShippingOption } from './SeedShippingOption.js';

export interface SeedServiceZone {
  geoZones: readonly CreateGeoZone[];
  name: string;
  shippingOptions: readonly SeedShippingOption[];
}
