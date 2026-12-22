import { beforeAll, describe, expect, it } from 'vitest';

import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';
import { type GeoZoneCreation } from '@pimiento/backend-http';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildGrpcCreateGeoZone } from './buildGrpcCreateGeoZone.js';

describe(buildGrpcCreateGeoZone, () => {
  describe.each<[string, GeoZoneCreation, CreateGeoZone]>([
    [
      'a country geo zone creation',
      FulfillmentFixtures.countryGeoZoneCreation,
      { zone: FulfillmentFixtures.countryGeoZone.zone },
    ],
    [
      'a province geo zone creation',
      FulfillmentFixtures.provinceGeoZoneCreation,
      { zone: FulfillmentFixtures.provinceGeoZone.zone },
    ],
    [
      'a city geo zone creation',
      FulfillmentFixtures.cityGeoZoneCreation,
      { zone: FulfillmentFixtures.cityGeoZone.zone },
    ],
    [
      'a zip geo zone creation',
      FulfillmentFixtures.zipGeoZoneCreation,
      { zone: FulfillmentFixtures.zipGeoZone.zone },
    ],
  ])(
    'having %s',
    (_: string, geoZoneCreation: GeoZoneCreation, expected: CreateGeoZone) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcCreateGeoZone(geoZoneCreation);
        });

        it('should return the gRPC geo zone to create', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
