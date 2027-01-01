import { beforeAll, describe, expect, it } from 'vitest';

import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';
import { trimGeoZoneText } from './trimGeoZoneText.js';

describe(trimGeoZoneText, () => {
  describe.each<[string, GeoZoneToCreate, GeoZoneToCreate]>([
    [
      'a country',
      { country_code: 'ES', type: GeoZoneType.country },
      { country_code: 'ES', type: GeoZoneType.country },
    ],
    [
      'a province',
      { country_code: 'ES', province_code: 'M', type: GeoZoneType.province },
      { country_code: 'ES', province_code: 'M', type: GeoZoneType.province },
    ],
    [
      'a city with spaces around it',
      {
        city: ' San Fernando ',
        country_code: 'ES',
        province_code: 'CA',
        type: GeoZoneType.city,
      },
      {
        city: 'San Fernando',
        country_code: 'ES',
        province_code: 'CA',
        type: GeoZoneType.city,
      },
    ],
    [
      'a zip with spaces around it',
      {
        city: 'Madrid ',
        country_code: 'ES',
        province_code: 'M',
        type: GeoZoneType.zip,
        zip: ' 28013',
      },
      {
        city: 'Madrid',
        country_code: 'ES',
        province_code: 'M',
        type: GeoZoneType.zip,
        zip: '28013',
      },
    ],
  ])(
    'having %s',
    (_: string, geoZoneFixture: GeoZoneToCreate, expected: GeoZoneToCreate) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = trimGeoZoneText(geoZoneFixture);
        });

        it('should return the geo zone without them', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
