import { beforeAll, describe, expect, it } from 'vitest';

import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type GeoZoneToCreate } from '../models/GeoZoneToCreate.js';
import { isValidGeoZoneCode } from './isValidGeoZoneCode.js';

describe(isValidGeoZoneCode, () => {
  describe.each<[string, GeoZoneToCreate, boolean]>([
    [
      'a country geo zone of an assigned country',
      { country_code: 'ES', type: GeoZoneType.country },
      true,
    ],
    [
      'a country geo zone of an unassigned country',
      { country_code: 'ZZ', type: GeoZoneType.country },
      false,
    ],
    [
      'a country geo zone of a lower case country',
      { country_code: 'es', type: GeoZoneType.country },
      false,
    ],
    [
      'a province geo zone of a subdivision of the country',
      { country_code: 'ES', province_code: 'M', type: GeoZoneType.province },
      true,
    ],
    [
      'a province geo zone of a numeric subdivision of the country',
      { country_code: 'PT', province_code: '11', type: GeoZoneType.province },
      true,
    ],
    [
      'a province geo zone of a subdivision of another country',
      { country_code: 'PT', province_code: 'M', type: GeoZoneType.province },
      false,
    ],
    [
      'a province geo zone of an unknown subdivision',
      { country_code: 'ES', province_code: 'ZZZ', type: GeoZoneType.province },
      false,
    ],
    [
      'a province geo zone of an unassigned country',
      { country_code: 'ZZ', province_code: 'M', type: GeoZoneType.province },
      false,
    ],
    [
      'a city geo zone of a subdivision of the country',
      {
        city: 'Madrid',
        country_code: 'ES',
        province_code: 'M',
        type: GeoZoneType.city,
      },
      true,
    ],
    [
      'a city geo zone of a subdivision of another country',
      {
        city: 'Lisboa',
        country_code: 'ES',
        province_code: '11',
        type: GeoZoneType.city,
      },
      false,
    ],
    [
      'a zip geo zone of a subdivision of the country',
      {
        city: 'Madrid',
        country_code: 'ES',
        province_code: 'M',
        type: GeoZoneType.zip,
        zip: '28001',
      },
      true,
    ],
    [
      'a zip geo zone of an unknown subdivision',
      {
        city: 'Madrid',
        country_code: 'ES',
        province_code: 'XX',
        type: GeoZoneType.zip,
        zip: '28001',
      },
      false,
    ],
  ])('having %s', (_: string, geoZoneFixture: GeoZoneToCreate, expected) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidGeoZoneCode(geoZoneFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
