import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoZone } from '@pimiento/backend-http';

import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.ts';
import { type GeoZoneDescription } from '../models/GeoZoneDescription.ts';
import { describeGeoZone } from './describeGeoZone.ts';

describe(describeGeoZone, () => {
  describe.each<[string, GeoZone, GeoZoneDescription]>([
    [
      'a country geo zone',
      GeoZoneFixtures.withTypeCountry,
      { kind: 'Country', label: 'Spain', place: undefined },
    ],
    [
      'a province geo zone',
      GeoZoneFixtures.withTypeProvince,
      { kind: 'Region', label: 'Madrid', place: 'Spain' },
    ],
    [
      'a city geo zone',
      GeoZoneFixtures.withTypeCity,
      { kind: 'City', label: 'Madrid', place: 'Madrid, Spain' },
    ],
    [
      'a zip geo zone',
      GeoZoneFixtures.withTypeZip,
      { kind: 'Postal code', label: '28013', place: 'Madrid, Madrid, Spain' },
    ],
  ])(
    'having %s',
    (_: string, geoZoneFixture: GeoZone, expected: GeoZoneDescription) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeGeoZone(geoZoneFixture);
        });

        it('should return the geo zone description', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
