import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoZone } from '@pimiento/backend-fulfillment-grpc';
import { type GeoZone as HttpGeoZone } from '@pimiento/backend-http';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpGeoZone } from './buildHttpGeoZone.js';

describe(buildHttpGeoZone, () => {
  describe.each<[string, GeoZone, HttpGeoZone]>([
    [
      'a country geo zone',
      FulfillmentFixtures.countryGeoZone,
      FulfillmentFixtures.httpCountryGeoZone,
    ],
    [
      'a province geo zone',
      FulfillmentFixtures.provinceGeoZone,
      FulfillmentFixtures.httpProvinceGeoZone,
    ],
    [
      'a city geo zone',
      FulfillmentFixtures.cityGeoZone,
      FulfillmentFixtures.httpCityGeoZone,
    ],
    [
      'a zip geo zone',
      FulfillmentFixtures.zipGeoZone,
      FulfillmentFixtures.httpZipGeoZone,
    ],
  ])('having %s', (_: string, geoZone: GeoZone, expected: HttpGeoZone) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpGeoZone(geoZone);
      });

      it('should return the HTTP geo zone', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a geo zone without a zone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpGeoZone(FulfillmentFixtures.geoZoneWithoutZone);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            'The service zone service answered a geo zone without a zone',
          ),
        );
      });
    });
  });
});
