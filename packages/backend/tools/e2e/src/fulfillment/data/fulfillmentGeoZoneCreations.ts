import { type GeoZoneCreation } from '@pimiento/backend-http';

export const EVERY_KIND_OF_GEO_ZONE_CREATION: readonly GeoZoneCreation[] = [
  { countryCode: 'ES', type: 'country' },
  { countryCode: 'ES', provinceCode: 'M', type: 'province' },
  { city: 'Madrid', countryCode: 'ES', provinceCode: 'M', type: 'city' },
  {
    city: 'Madrid',
    countryCode: 'ES',
    provinceCode: 'M',
    type: 'zip',
    zip: '28001',
  },
];
