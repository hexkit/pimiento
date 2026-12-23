import { type GeoZoneCreation } from '@pimiento/backend-http';

import { type GeoZoneDraft } from '../models/GeoZoneDraft.ts';

export function buildGeoZoneCreations(draft: GeoZoneDraft): GeoZoneCreation[] {
  switch (draft.coverage) {
    case 'country':
      return [{ countryCode: draft.countryCode, type: 'country' }];
    case 'province':
      return draft.provinceCodes.map(
        (provinceCode: string): GeoZoneCreation => ({
          countryCode: draft.countryCode,
          provinceCode,
          type: 'province',
        }),
      );
    case 'city':
      return draft.provinceCodes.map(
        (provinceCode: string): GeoZoneCreation => ({
          city: draft.city,
          countryCode: draft.countryCode,
          provinceCode,
          type: 'city',
        }),
      );
    case 'zip':
      return draft.provinceCodes.flatMap(
        (provinceCode: string): GeoZoneCreation[] =>
          draft.zips.map((zip: string): GeoZoneCreation => ({
            city: draft.city,
            countryCode: draft.countryCode,
            provinceCode,
            type: 'zip',
            zip,
          })),
      );
  }
}
