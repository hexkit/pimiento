import { beforeAll, describe, expect, it } from 'vitest';

import {
  type GeoZone,
  GeoZoneType,
  type ServiceZone,
} from '@pimiento/backend-fulfillment-application';
import { type GeoZone as GeoZoneMessage } from '@pimiento/backend-fulfillment-grpc';

import { buildGeoZoneMessage } from './buildGeoZoneMessage.js';

const GEO_ZONE_ID_FIXTURE: string = '20000000-0000-4000-8000-000000000001';
const SERVICE_ZONE_FIXTURE: ServiceZone = {
  fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
  id: '10000000-0000-4000-8000-000000000001',
  name: 'Iberia',
};

describe(buildGeoZoneMessage, () => {
  describe.each<[string, GeoZone, GeoZoneMessage['zone']]>([
    [
      'a country geo zone',
      {
        country_code: 'ES',
        id: GEO_ZONE_ID_FIXTURE,
        serviceZone: SERVICE_ZONE_FIXTURE,
        type: GeoZoneType.country,
      },
      { $case: 'country', country: { countryCode: 'ES' } },
    ],
    [
      'a province geo zone',
      {
        country_code: 'ES',
        id: GEO_ZONE_ID_FIXTURE,
        province_code: 'M',
        serviceZone: SERVICE_ZONE_FIXTURE,
        type: GeoZoneType.province,
      },
      { $case: 'province', province: { countryCode: 'ES', provinceCode: 'M' } },
    ],
    [
      'a city geo zone',
      {
        city: 'Madrid',
        country_code: 'ES',
        id: GEO_ZONE_ID_FIXTURE,
        province_code: 'M',
        serviceZone: SERVICE_ZONE_FIXTURE,
        type: GeoZoneType.city,
      },
      {
        $case: 'city',
        city: { city: 'Madrid', countryCode: 'ES', provinceCode: 'M' },
      },
    ],
    [
      'a zip geo zone',
      {
        city: 'Madrid',
        country_code: 'ES',
        id: GEO_ZONE_ID_FIXTURE,
        province_code: 'M',
        serviceZone: SERVICE_ZONE_FIXTURE,
        type: GeoZoneType.zip,
        zip: '28013',
      },
      {
        $case: 'zip',
        zip: {
          city: 'Madrid',
          countryCode: 'ES',
          provinceCode: 'M',
          zip: '28013',
        },
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      geoZoneFixture: GeoZone,
      expectedZone: GeoZoneMessage['zone'],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGeoZoneMessage(geoZoneFixture);
        });

        it('should return the geo zone message', () => {
          expect(result).toStrictEqual({
            id: GEO_ZONE_ID_FIXTURE,
            serviceZoneId: SERVICE_ZONE_FIXTURE.id,
            zone: expectedZone,
          });
        });
      });
    },
  );
});
