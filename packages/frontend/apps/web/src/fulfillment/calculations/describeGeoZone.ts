import { type GeoZone } from '@pimiento/backend-http';

import { type GeoZoneDescription } from '../models/GeoZoneDescription.ts';
import { findCountryName } from './findCountryName.ts';
import { findRegionName } from './findRegionName.ts';

export function describeGeoZone(geoZone: GeoZone): GeoZoneDescription {
  const countryName: string = findCountryName(geoZone.countryCode);

  switch (geoZone.type) {
    case 'country':
      return { kind: 'Country', label: countryName, place: undefined };
    case 'province':
      return {
        kind: 'Region',
        label: findRegionName(geoZone.countryCode, geoZone.provinceCode),
        place: countryName,
      };
    case 'city':
      return {
        kind: 'City',
        label: geoZone.city,
        place: `${findRegionName(geoZone.countryCode, geoZone.provinceCode)}, ${countryName}`,
      };
    case 'zip':
      return {
        kind: 'Postal code',
        label: geoZone.zip,
        place: `${geoZone.city}, ${findRegionName(geoZone.countryCode, geoZone.provinceCode)}, ${countryName}`,
      };
  }
}
